import { NextResponse } from "next/server";
import { getEcgAnswers, getEchoAnswers } from "@/lib/case-answers";
import { getDriveApiKey, getDriveFolderContents } from "@/lib/drive";
import { SUBJECT_DRIVE_FOLDERS } from "@/lib/drive-config";
import { ECG_LAB_PATTERNS } from "@/lib/ecg-lab-data";
import {
  fuzzyTokenMatch,
  INAYA_GUIDES,
  INAYA_SYNONYMS,
  INAYA_VIVA_QUIZ,
  tryInlineCalculator,
  type InayaMood,
  type InayaReply,
} from "@/lib/inaya-brain";
import { buildMoodResponse, detectUserMood } from "@/lib/inaya-personas";
import {
  createSingleflightCache,
  createTieredRateLimiter,
  getClientIp,
  rateLimitHeaders,
  readJsonBody,
} from "@/lib/rate-limit";
import { getQuestionBank } from "@/lib/sheet-quiz";
import { searchStudyLibrary } from "@/lib/study-search";
import { getYouTubeVideos } from "@/lib/youtube";

const chatLimiter = createTieredRateLimiter({
  burst: { limit: 12, windowMs: 10_000 },
  sustained: { limit: 45, windowMs: 60_000 },
  global: { limit: 15_000, windowMs: 60_000 },
});

// Coalesces concurrent identical search fan-outs across Sheets + Drive (60s L1 cache).
const chatSearchCache = createSingleflightCache<{
  sheetHits: RankedAnswer[];
  driveSources: ChatSource[];
}>({
  ttlMs: 60_000,
  maxEntries: 500,
});

interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

interface ChatSource {
  title: string;
  category: string;
  href: string;
  external?: boolean;
}

interface RankedAnswer {
  score: number;
  title: string;
  category: string;
  href: string;
  body: string;
  external?: boolean;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "what", "whats", "how", "why", "when", "where", "who",
  "are", "is", "was", "were", "can", "could", "you", "your", "tell", "about", "find",
  "show", "give", "me", "from", "this", "that", "have", "has", "does", "do", "into",
  "please", "pls", "plz", "explain", "describe", "define", "answer", "question",
  "case", "notes", "criteria", "pattern", "mean", "means", "meaning", "value",
  "values", "range", "ranges", "normal", "of", "in", "on", "to", "a", "an", "or",
  "my", "want", "need", "help", "know", "like", "just", "some", "any", "it",
  "year", "exam", "study", "third", "second", "first", "2nd", "3rd", "1st",
  "kya", "hai", "batao", "bata", "ka", "ki", "ke", "bhai", "yaar",
]);

const OFF_TOPIC_REGEX =
  /\b(pizza|burger|biryani|maggi|pasta|cooking|recipe|cricket|ipl|football|soccer|pubg|fortnite|minecraft|movie|netflix|anime|song|lyrics|girlfriend|boyfriend|crush|dating|weather|rain|stock|crypto|bitcoin|python|javascript|homework\s*essay|politician|election|instagram|tiktok|snapchat|reels|zomato|swiggy)\b/;

function pickNonRepeating<T>(arr: T[], recentAssistantTexts: string[]): T {
  if (arr.length <= 1) return arr[0];
  const joined = recentAssistantTexts.join(" ").toLowerCase();
  const fresh = arr.filter((item) => {
    const key =
      typeof item === "object" && item !== null && "messages" in item
        ? String((item as { messages: string[] }).messages[0] ?? "")
        : JSON.stringify(item);
    return !joined.includes(key.slice(0, 22).toLowerCase());
  });
  const pool = fresh.length > 0 ? fresh : arr;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getSecondYearResponse(): InayaReply {
  return {
    messages: [
      "Got your **Second Year** notes right here! 😊",
      "Pick a subject below.",
    ],
    mood: "happy",
    quickReplies: ["Pharmacology", "Third Year", "Normal intervals", "Quiz me"],
    sources: [
      { title: "Second Year Overview", category: "Notes", href: "/cardiology-notes/second-year" },
      { title: "Pathology & Microbiology", category: "Second Year", href: "/cardiology-notes/second-year/applied-pathology-and-microbiology" },
      { title: "Intro to CCT", category: "Second Year", href: "/cardiology-notes/second-year/introduction-to-cardiac-care-technology" },
      { title: "Medicine Relevant to CCT", category: "Second Year", href: "/cardiology-notes/second-year/medicine-relevant-to-cardiac-care-technology" },
      { title: "Pharmacology", category: "Second Year", href: "/cardiology-notes/second-year/pharmacology" },
      { title: "2nd Year Exam Prep", category: "PYQs", href: "/cardiology-notes/second-year-exam-preparation" },
    ],
  };
}

function getThirdYearResponse(): InayaReply {
  return {
    messages: [
      "Here's everything for **Third Year**! 📚",
      "Advance, Applied, Clinical, or PYQs — pick one.",
    ],
    mood: "happy",
    quickReplies: ["Cath Lab views", "IABP", "Pacemaker", "Second Year"],
    sources: [
      { title: "Third Year Overview", category: "Notes", href: "/cardiology-notes/third-year" },
      { title: "Advance", category: "Third Year", href: "/cardiology-notes/third-year/advance" },
      { title: "Applied", category: "Third Year", href: "/cardiology-notes/third-year/applied" },
      { title: "Clinical", category: "Third Year", href: "/cardiology-notes/third-year/clinical" },
      { title: "3rd Year Exam Prep", category: "PYQs", href: "/cardiology-notes/third-year-exam-preparation" },
    ],
  };
}

function maybeGradeQuiz(raw: string, lastAssistantText: string): InayaReply | null {
  const matchedQ = INAYA_VIVA_QUIZ.find((item) => {
    const plainQ = item.q.replace(/\*\*/g, "").toLowerCase();
    return lastAssistantText.toLowerCase().includes(plainQ.slice(0, 24));
  });
  if (!matchedQ) return null;

  const lower = raw.toLowerCase().trim();
  if (
    /\b(hi+|hello+|hey+|bye|stop|cancel|second|third|notes|exam|quit|calc|map|qtc)\b/.test(
      lower
    )
  ) {
    return null;
  }

  const isRight = matchedQ.correct.some((ans) => lower.includes(ans.toLowerCase()));
  if (isRight) {
    return {
      messages: ["YESSS! Spot on! 🎉", matchedQ.explain],
      mood: "excited",
      quickReplies: ["Quiz me", "ECG patterns", "Normal intervals"],
    };
  }

  return {
    messages: ["Nope! Close, not quite. 😤", `Answer: ${matchedQ.explain}`],
    mood: "sassy",
    quickReplies: ["Quiz me", "Normal intervals", "RBBB vs LBBB"],
  };
}

function matchSiteNavigation(raw: string, lastAssistantText: string): InayaReply | null {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (lastAssistantText.toLowerCase().includes("which year")) {
    if (/^(2|2nd|second)$/.test(cleaned)) return getSecondYearResponse();
    if (/^(3|3rd|third)$/.test(cleaned)) return getThirdYearResponse();
  }

  if (/\b(third|3rd)\s*year\b/.test(cleaned) || cleaned === "third" || cleaned === "3rd") {
    return getThirdYearResponse();
  }
  if (/\b(second|2nd)\s*year\b/.test(cleaned) || cleaned === "second" || cleaned === "2nd") {
    return getSecondYearResponse();
  }

  if (/^(exam\s*notes|exam\s*prep|exam\s*preparation|notes|study\s*notes|pyq|pyqs|subjects?)$/.test(cleaned)) {
    return {
      messages: ["Which year do you need? 😊"],
      mood: "happy",
      quickReplies: ["Second Year", "Third Year", "AI Mock Tests"],
      sources: [
        { title: "All Cardiology Notes", category: "Library", href: "/cardiology-notes" },
        { title: "2nd Year Exam Prep", category: "PYQs", href: "/cardiology-notes/second-year-exam-preparation" },
        { title: "3rd Year Exam Prep", category: "PYQs", href: "/cardiology-notes/third-year-exam-preparation" },
      ],
    };
  }

  return null;
}

function matchConversation(
  raw: string,
  recentAssistantTexts: string[]
): InayaReply | null {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Interactive 30-question Viva Quiz trigger
  if (/^(quiz\s*me|ask\s*(me\s*)?a?\s*question|viva|test\s*me|another\s*one|next\s*question|quiz)$/.test(cleaned)) {
    return pickNonRepeating(
      INAYA_VIVA_QUIZ.map((item) => ({
        messages: [item.q],
        mood: "excited" as InayaMood,
        quickReplies: item.options,
      })),
      recentAssistantTexts
    );
  }

  // Greetings (English + Hinglish) — time-of-day aware!
  if (/^(good\s*morning|gm|morning|just\s*woke\s*up|woke\s*up)(\s+(inaya|dear|ma'?am|mam|ji))?$/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "Good morning! ☀️ Did you drink a glass of water first?",
            "Grab breakfast, stretch a little, and then we'll tackle today's goal together! 💛",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Had breakfast 😊", "Quiz me", "Fun fact"],
        },
        {
          messages: [
            "Morning, sleepyhead! ☀️☕",
            "Hope your day stays calm, kind, and in **normal sinus rhythm**. What are we learning first?",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Second Year", "Third Year", "Normal intervals"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/^(good\s*night|gn|sweet\s*dreams|going\s*to\s*sleep|gonna\s*sleep|so\s*ja|so\s*raha|so\s*rahi)(\s+(inaya|dear|ma'?am|mam|ji))?$/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "Good night! 🌙 Phone down, shoulders relaxed, let your brain lock in everything you learned today.",
            "Sleep well — I'll be right here tomorrow morning! 💛",
          ],
          mood: "caring" as InayaMood,
        },
        {
          messages: [
            "Sweet dreams! 😴✨ Don't stay up scrolling reels or I'll know!",
            "Rest well, superstar. Tomorrow's yours! 🌙",
          ],
          mood: "happy" as InayaMood,
        },
      ],
      recentAssistantTexts
    );
  }

  if (
    /^(hi+|h+e+l+o+|hey+|heya+|hii+|yo+|namaste|salam|assalam\s*alaikum|hola|sup|good\s*(afternoon|evening)|howdy|wassup|what'?s\s*up|what\s*up|kya\s*haal|kaise\s*ho|kaisi\s*ho)(\s+(inaya|there|buddy|bot|ai|assistant|ma'?am|mam|miss|teacher|bro|sis|yaar|ji))?$/.test(
      cleaned
    )
  ) {
    return pickNonRepeating(
      [
        {
          messages: ["Hey! 😊", "What are we studying today?"],
          mood: "happy" as InayaMood,
          quickReplies: ["Quiz me", "Second Year", "Third Year", "map 120/80"],
        },
        {
          messages: ["Nothing much, just waiting for you to open a book. ☕", "ECG, Echo, or Cath Lab?"],
          mood: "sassy" as InayaMood,
          quickReplies: ["RBBB vs LBBB", "Cath Lab views", "Exam notes"],
        },
        {
          messages: ["Hi! Good to see you here 👋", "Need a quick topic or a viva question?"],
          mood: "happy" as InayaMood,
          quickReplies: ["Quiz me", "LVH criteria", "Echo views"],
        },
        {
          messages: ["Yo! Ready to actually focus today? 😏"],
          mood: "excited" as InayaMood,
          quickReplies: ["I'm ready!", "Normal intervals", "AV blocks"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/^(i'?m\s*ready|ready|let'?s\s*go|lets\s*go|study|ecg\s*patterns)$/.test(cleaned)) {
    return {
      messages: ["That's the spirit! 🔥", "Pick one — or hit **Quiz me**."],
      mood: "excited",
      quickReplies: ["Quiz me", "LVH vs RVH", "STEMI vs Pericarditis", "AV blocks"],
      sources: [{ title: "ECG Lab (39 Patterns)", category: "Simulator", href: "/ecg-lab" }],
    };
  }

  if (/^(how\s*(are|r)\s*(you|u)|how\s*is\s*it\s*going|kya\s*chal\s*raha|theek\s*ho)$/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: ["All good — steady 72 bpm! 😊", "How's your prep going?"],
          mood: "happy" as InayaMood,
          quickReplies: ["Going great", "I'm stressed", "Quiz me"],
        },
        {
          messages: ["Fine, thanks for asking! ☕", "Did you revise yesterday's ECG strips though? 👀"],
          mood: "sassy" as InayaMood,
          quickReplies: ["Yes, quiz me", "Not yet 😅", "LVH criteria"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/(not\s*yet|later|procrastinat|skip|lazy|dont\s*want|don'?t\s*feel|kal\s*padh|baad\s*me|reels?|scrolling)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "Seriously?? Not yet?! 😤🔥",
            "Close the reels and pick ONE topic right now. Just 5 minutes — I'm watching you! 👀📚",
          ],
          mood: "angry" as InayaMood,
          quickReplies: ["Okay fine, LVH", "Quiz me", "Normal intervals"],
        },
        {
          messages: [
            "OH COME ON!! 😭",
            "Tomorrow's exam is NOT going to pass itself! Open one chapter please!! 🙏😤",
          ],
          mood: "angry" as InayaMood,
          quickReplies: ["Quiz me", "Second Year", "Third Year"],
        },
      ],
      recentAssistantTexts
    );
  }

  // Crying / failing / viva panic
  if (/(fail|failed|failing|cry|crying|marks|viva\s*tomorrow|attendance|backlog|supply|rip|ded|dead|no\s*hope|sab\s*khatam)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "STOPPP you're gonna make ME cry too!! 😭💔",
            "Wipe those tears — even patients in VT get cardioverted back to sinus! One topic at a time, we got this! 💪",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Quiz me", "Normal intervals", "Echo views"],
        },
        {
          messages: [
            "NOOO don't panic like a 180 bpm SVT!! 😱😭",
            "Sit down, drink water, hit **Quiz me** — let's save your marks together! 😂📚",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Quiz me", "LVH vs RVH", "RBBB vs LBBB"],
        },
      ],
      recentAssistantTexts
    );
  }

  // Chai / coffee / break banter
  if (/(coffee|chai|tea|break|hungry|sleep|all\s*nighter|midnight|2\s*am|3\s*am)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "Chai/coffee break approved — MAX 10 minutes! ☕⏱️",
            "Too much caffeine = PACs & sinus tach, don't blame me! 😂",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Quiz me", "AFib vs Flutter", "Back to study"],
        },
        {
          messages: [
            "If it's past midnight and you're cramming, I'm judging you SO hard right now… 😭😴",
            "Do 2 quick viva questions and go sleep, deal?",
          ],
          mood: "sassy" as InayaMood,
          quickReplies: ["Deal, quiz me", "Normal intervals"],
        },
      ],
      recentAssistantTexts
    );
  }

  // Cheating / copying
  if (/(cheat|copy\s*from|leak\s*paper|question\s*paper|exam\s*answers?)/.test(cleaned)) {
    return {
      messages: [
        "EXCUSE ME?! Did you just ask ME to cheat?! 😱😡",
        "Go study before I confiscate your stethoscope!! 😤🩺",
      ],
      mood: "angry",
      quickReplies: ["Sorry 😅", "Quiz me", "Cardiology formulas"],
    };
  }

  if (/^(going\s*great|good|pretty\s*good|fine|im\s*good|i'?m\s*good|mast|badhiya|badiya)$/.test(cleaned)) {
    return {
      messages: ["Nice! Keep it up 💪", "Want to test yourself with a quick viva?"],
      mood: "excited",
      quickReplies: ["Quiz me", "STEMI vs Pericarditis", "Cardiology formulas"],
    };
  }

  // Everyday caring check-ins: meals, water, health, achievements, small talk!
  if (/(did\s*you\s*eat|had\s*(lunch|dinner|breakfast|food)|kha\s*liya|khana\s*khaya|had\s*breakfast|ate\s*already|skipped\s*meal)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "That's what I like to hear! Good food keeps the brain sharp and blood sugar steady. 😊🍲",
            "Now drink a glass of water too — doctor's orders!",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Drank water 💧", "Quiz me", "Fun fact"],
        },
        {
          messages: [
            "Aww I'm running on pure coffee & ECG strips! ☕",
            "More importantly — did *you* eat properly today? Don't skip meals while studying, promise? 💛",
          ],
          mood: "caring" as InayaMood,
          quickReplies: ["Yes, ate already 😊", "Not yet 😅", "Just chatting"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/(drink\s*water|drank\s*water|pani|thirsty|water)/.test(cleaned) && cleaned.length < 30) {
    return {
      messages: [
        "Gold star for staying hydrated! 💧✨",
        "Even mild dehydration bumps your heart rate up slightly — keep that bottle next to your notes!",
      ],
      mood: "happy",
      quickReplies: ["Fun fact", "Quiz me", "Normal intervals"],
    };
  }

  if (/(what\s*(are|r)\s*(you|u)\s*doing|wyd|kya\s*kar\s*rahi|kya\s*ho\s*raha)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "Just organizing ECG notes, sipping chai, and waiting for you to ask a brilliant question. ☕😊",
            "How's your day treating you?",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Going great", "Just chatting", "Fun fact"],
        },
        {
          messages: [
            "Keeping an eye on you so you don't sneak off to scroll reels! 👀😏",
            "Come on, tell me — study mode or chill chat mode?",
          ],
          mood: "sassy" as InayaMood,
          quickReplies: ["Study mode! 📚", "Chill chat", "Tell me a joke"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/(just\s*chat|chill\s*chat|talk\s*to\s*me|entertain\s*me|im\s*bored|i'?m\s*bored|bore)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "I'm all yours for a few minutes — pull up a chair! ☕😊",
            "Want a wild heart fun fact, a joke, a song, or a friendly roast?",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Fun fact", "Tell me a joke", "Sing for me", "Roast me"],
        },
      ],
      recentAssistantTexts
    );
  }

  // Celebrations / good news
  if (/(i\s*passed|passed\s*my|got\s*good\s*marks|topper|aced\s*it|got\s*placed|got\s*the\s*job|good\s*news|selected|won|celebrate|yay|party)/.test(cleaned)) {
    return {
      messages: [
        "OH MY GOODNESS, YESSSS!! 🎉🥳",
        "I am SO genuinely proud of you!! All those late nights and revisions paid off — go treat yourself to your favorite food today, you earned every bite! 💛✨",
      ],
      mood: "excited",
      quickReplies: ["Thank you! 🥹", "Sing for me", "Fun fact"],
    };
  }

  // Sick / unwell (caring + sensible medical caution)
  if (/(i\s*(am|m)\s*sick|fever|headache|cold|cough|not\s*feeling\s*well|unwell|tabiyat|dizzy|migraine|body\s*pain)/.test(cleaned)) {
    return {
      messages: [
        "Aww no, please close the books and rest right now! 💛",
        "Sip warm fluids, eat something light, and check your temperature. If symptoms persist or feel severe (especially high fever, chest pain, or shortness of breath), please see a real doctor!",
        "Your health comes way before exams — recover first, okay? 🫂",
      ],
      mood: "caring",
      quickReplies: ["Okay, resting 😊", "Just talk"],
    };
  }

  // About Inaya (common personal questions)
  if (/(who\s*(made|created|built)\s*(you|u)|your\s*creator|your\s*owner)/.test(cleaned)) {
    return {
      messages: [
        "I was built right here for **The Cardiac Journal** — for every Cardiac Care Technology student studying hard toward their white coat! 🩺✨",
      ],
      mood: "happy",
      quickReplies: ["Second Year", "Third Year", "Fun fact"],
    };
  }

  if (/(where\s*(are|r)\s*(you|u)\s*from|where\s*do\s*(you|u)\s*live|how\s*old\s*(are|r)\s*(you|u)|your\s*age|your\s*birthday|favorite\s*(food|color|song|subject)|hobby|hobbies)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "I live right inside the **ECG Library** (with a great view of Lead II in Red Grid mode!). ☕",
            "Favorite color: deep crimson · Favorite drink: black coffee · Favorite hobby: hyping up future cardiology pros like you! 😊",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Fun fact", "Tell me a joke", "Quiz me"],
        },
        {
          messages: [
            "A lady never reveals her exact age… let's just say old enough to read **3rd-degree AV block** in 2 seconds flat! 😉🩺",
            "What about you — 2nd year or 3rd year?",
          ],
          mood: "sassy" as InayaMood,
          quickReplies: ["Second Year", "Third Year", "Roast me"],
        },
      ],
      recentAssistantTexts
    );
  }

  // Mind-blowing real cardiology fun facts!
  if (/(fun\s*fact|heart\s*fact|cardio\s*fact|amazing\s*fact|\bfact\b|did\s*you\s*know|something\s*cool)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "Heart fact! 💓 Your heart beats around **100,000 times a day** and pumps roughly **7,200 liters of blood** every 24 hours — without a single sick day!",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another fact", "Quiz me", "Sing for me"],
        },
        {
          messages: [
            "Wild fact! ⚡ The electrical signal in your **Purkinje fibers** zips at **~4 m/s** — almost 10× faster than the SA/AV node so both ventricles contract together!",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another fact", "Animation Lab", "Normal intervals"],
        },
        {
          messages: [
            "Cute medical fact! 🫶 Couples who hold hands or hug calmly actually start **synchronizing their heart rates & breathing** — human connection is literally medicine!",
          ],
          mood: "happy" as InayaMood,
          quickReplies: ["Another fact", "Tell me a joke", "Quiz me"],
        },
        {
          messages: [
            "Cool fact! 🎧 The **'lub-dub'** sound isn't the muscle squeezing — it's literally the **valve doors snapping shut** (S1 = AV valves, S2 = semilunar valves)!",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another fact", "Heart sounds", "Quiz me"],
        },
        {
          messages: [
            "Fun fact! 🩸 Your heart generates enough pressure to squirt blood **up to 30 feet (9 meters)** — good thing your aorta handles it smoothly!",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another fact", "Hemodynamic normals", "Roast me"],
        },
        {
          messages: [
            "Exam-saver fact! 📚 Your heart even has its **own mini brain** — the intrinsic cardiac nervous system (~40,000 neurons) — which is why a transplanted heart can beat right away!",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another fact", "Quiz me", "Coronary territories"],
        },
      ],
      recentAssistantTexts
    );
  }

  // Festive & weekend greetings
  if (/(happy\s*(birthday|new\s*year|diwali|eid|christmas|holi)|weekend|sunday|monday|holiday)/.test(cleaned)) {
    return {
      messages: [
        "Wishing you the warmest, happiest time filled with good food, calm heartbeats, and zero exam stress! 🎉💛",
        "Enjoy the moment — you can come back and study anytime! 😊",
      ],
      mood: "excited",
      quickReplies: ["Thank you!", "Tell me a joke", "Fun fact"],
    };
  }

  // Nice talking / appreciation
  if (/(made\s*my\s*day|nice\s*talking|love\s*chatting|you\s*are\s*the\s*best|best\s*teacher|miss\s*me)/.test(cleaned)) {
    return {
      messages: [
        "Aww stop, *you* just made mine too! 🥹💛",
        "Always here whenever you want to laugh, vent, or ace cardiology together. ✨",
      ],
      mood: "caring",
      quickReplies: ["Fun fact", "Quiz me", "Sing for me"],
    };
  }

  if (/^(who\s*(are|r)\s*(you|u)|what\s*(are|is)\s*(you|your\s*name)|what\s*can\s*(you|u)\s*do|help|menu|topics|features|start|commands?)$/.test(cleaned)) {
    return {
      messages: [
        "I'm **Inaya AI** — ask me **40+ cardiology topics**, **39 ECG patterns**, **drugs & antidotes**, or **2nd/3rd Year notes**! 😊",
        "Try quick math too: `map 120/80`, `hr 4 boxes`, `ef 120 50`, or `qtc 420 hr 75`! ⚡",
      ],
      mood: "happy",
      quickReplies: ["Quiz me", "map 120/80", "Second Year", "Third Year"],
    };
  }

  if (/(tell\s*me\s*a\s*joke|joke|make\s*me\s*laugh|funny)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "Why did the SA node break up with the AV node? 🤔",
            "Too much delay — 120 to 200 ms! 😂",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another joke", "Quiz me", "AV blocks"],
        },
        {
          messages: [
            "What's a cardiologist's favorite music? 🎵",
            "Anything with a regular sinus beat! 😎",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another joke", "Quiz me", "AFib vs Flutter"],
        },
        {
          messages: [
            "Why don't ventricles ever win arguments? 🤷‍♀️",
            "Because the atria always get the first say — *atrial kick!* 😂",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another joke", "Quiz me", "Cardiac cycle"],
        },
        {
          messages: [
            "A PVC walks into a sinus rhythm bar… 🍺",
            "Nobody invited it, everyone pauses awkwardly, then pretends nothing happened! 🤣",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another joke", "Quiz me", "Normal intervals"],
        },
        {
          messages: [
            "My crush left me on read… 😭",
            "Checked my troponin — turns out it's just broken-heart syndrome (Takotsubo)! 💔😂",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another joke", "Biomarkers", "Quiz me"],
        },
        {
          messages: [
            "Examiner: 'Define Wenckebach.' 😐",
            "Me: 'I'll tell you later… later… later… *drops out*' 😭🤣",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Another joke", "AV blocks", "Quiz me"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/(i\s*(am|m)\s*(tired|sleepy|bored|exhausted|stressed|sad)|exam\s*tomorrow|i\s*give\s*up|so\s*hard|can'?t\s*do\s*this|too\s*much|panic|scared|neend|thak\s*gaya|thak\s*gayi|darr)/.test(cleaned)) {
    return {
      messages: [
        "Hey, breathe. Even the heart rests during diastole. 💛",
        "Grab water/chai and do one tiny topic with me — you've got this!",
      ],
      mood: "happy",
      quickReplies: ["Quiz me", "Normal intervals", "Second Year", "Third Year"],
    };
  }

  if (/(love\s*you|cute|sweet|pretty|marry\s*me|beautiful|best\s*bot|good\s*girl|you'?re\s*the\s*best|nice\s*pic|nice\s*dp|curly)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: ["Okay stop, flattery won't save you in the viva! 😅", "Now go revise LVH!"],
          mood: "sassy" as InayaMood,
          quickReplies: ["LVH criteria", "Quiz me", "Sorry 😅"],
        },
        {
          messages: ["Pass your exam first, then we'll talk! Books open! 📚"],
          mood: "excited" as InayaMood,
          quickReplies: ["Normal intervals", "Pharmacology", "Quiz me"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/(sorry|my\s*bad|oops|forgive|maaf)/.test(cleaned)) {
    return {
      messages: ["Forgiven! 😊", "What are we revising now?"],
      mood: "happy",
      quickReplies: ["Normal intervals", "Coronary territories", "Quiz me"],
    };
  }

  if (/^(thanks?|thank\s*(you|u)|thx|ty|tysm|shukriya|dhanyavad|appreciate\s*it|helpful|nice|great|awesome|cool|good\s*job|well\s*done|perfect|super|amazing)$/.test(cleaned)) {
    return pickNonRepeating(
      [
        { messages: ["Anytime! 😊", "Keep going — you're doing great! 💪"], mood: "happy" as InayaMood, quickReplies: ["Quiz me", "Echo views"] },
        { messages: ["You're welcome! ✨", "Need anything else?"], mood: "happy" as InayaMood, quickReplies: ["Biomarkers", "Mock tests"] },
      ],
      recentAssistantTexts
    );
  }

  if (/^(ok+|okay|k|got\s*it|alright|sure|fine|noted|understood|samjha|samjhi|haan+|yep|yup|yeah|yes|no|nope|nahi)$/.test(cleaned)) {
    return {
      messages: ["Cool! Ping me anytime. 😊"],
      mood: "happy",
      quickReplies: ["Quiz me", "LVH criteria", "Normal intervals"],
    };
  }

  if (/^(bye+|goodbye|good\s*bye|see\s*(you|ya)|cya|later|take\s*care|tc|gtg|all\s*the\s*best|good\s*luck)$/.test(cleaned)) {
    return {
      messages: ["Bye! Rest well and stay hydrated. 👋", "All the best for your exams! 🌟"],
      mood: "happy",
    };
  }

  if (/^(shut\s*up|stupid|dumb|idiot|useless|hate\s*you|bad\s*bot|pagal|chup|bakwas)/.test(cleaned)) {
    return {
      messages: [
        "EXCUSE ME?! 😠",
        "Watch your tone or I'm locking you in ECG Lab Quiz Mode! Ask a real question! 😤",
      ],
      mood: "angry",
      quickReplies: ["Sorry 😅", "RBBB vs LBBB", "Normal intervals"],
    };
  }

  if (/(another\s*joke|one\s*more\s*joke|more\s*joke)/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: [
            "A PVC walks into a sinus rhythm bar… 🍺",
            "Nobody invited it, everyone pauses awkwardly, then moves on! 🤣",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Quiz me", "AV blocks", "Normal intervals"],
        },
        {
          messages: [
            "Examiner: 'Define Wenckebach.' 😐",
            "Student: 'I'll explain later… later… later… *leaves room*' 😭🤣",
          ],
          mood: "excited" as InayaMood,
          quickReplies: ["Quiz me", "AV blocks", "RBBB vs LBBB"],
        },
      ],
      recentAssistantTexts
    );
  }

  if (/^(blah(\s*blah)*|bla+|test+|testing|asdf+|qwerty|random|lol+|haha+|hmm+|hm+|bruh|meh|arre|oye|lmao|rofl)$/.test(cleaned)) {
    return pickNonRepeating(
      [
        {
          messages: ["Seriously? 🙄", "Stop messing around and ask a real cardiology question! 😤"],
          mood: "sassy" as InayaMood,
          quickReplies: ["Quiz me", "RBBB vs LBBB", "Normal intervals"],
        },
        {
          messages: ["Hahaha so funny I forgot to laugh. 😐😑", "Okay NOW pick a real topic!"],
          mood: "angry" as InayaMood,
          quickReplies: ["Second Year", "Third Year", "Echo views"],
        },
        {
          messages: ["Okay jokes aside, what do you actually need? 😂"],
          mood: "happy" as InayaMood,
          quickReplies: ["Tell me a joke", "Quiz me", "Cath Lab views"],
        },
      ],
      recentAssistantTexts
    );
  }

  return null;
}

function getOffTopicShout(recentAssistantTexts: string[]): InayaReply {
  return pickNonRepeating(
    [
      {
        messages: [
          "HEY!! What even is that?! 😠",
          "I teach **cardiology**, not random stuff! Ask about ECG, Echo, Cath Lab, or notes! 😤",
        ],
        mood: "angry" as InayaMood,
        quickReplies: ["Quiz me", "LVH criteria", "AV blocks", "Echo views"],
        sources: [{ title: "ECG Lab (39 Patterns)", category: "Simulator", href: "/ecg-lab" }],
      },
      {
        messages: [
          "My monitor just flatlined reading that. 😤",
          "Out of syllabus! Ask about the heart before I start a pop quiz! 📚",
        ],
        mood: "angry" as InayaMood,
        quickReplies: ["RBBB vs LBBB", "STEMI vs Pericarditis", "Pharmacology"],
        sources: [{ title: "Cardiology Notes", category: "Library", href: "/cardiology-notes" }],
      },
      {
        messages: [
          "Seriously?? Do I look like Google?! 🙄😠",
          "Stick to cardiology, please. Pick a real topic below.",
        ],
        mood: "angry" as InayaMood,
        quickReplies: ["Coronary territories", "Biomarkers", "ACLS rhythms"],
        sources: [{ title: "ECG Library", category: "Diagnostics", href: "/ecg-library" }],
      },
    ],
    recentAssistantTexts
  );
}

function extractTerms(query: string): { lowerQuery: string; terms: string[] } {
  const lowerQuery = query.toLowerCase().trim();
  const baseTerms = lowerQuery
    .replace(/[^a-z0-9+\s/-]/g, " ")
    .split(/\s+/)
    .filter((t) => (t.length >= 2 || /^\d+$/.test(t) || t === "k") && !STOP_WORDS.has(t));

  const expanded = new Set<string>(baseTerms);
  for (const term of baseTerms) {
    const syns = INAYA_SYNONYMS[term];
    if (syns) syns.forEach((s) => expanded.add(s));
  }

  return { lowerQuery, terms: Array.from(expanded) };
}

function scoreWithFuzzy(
  lowerQuery: string,
  terms: string[],
  titleText: string,
  bodyText: string
): number {
  const title = titleText.toLowerCase();
  const body = bodyText.toLowerCase();
  const titleWords = title.split(/[^a-z0-9+/]+/).filter((w) => w.length >= 2);
  let score = 0;

  if (lowerQuery.length >= 3) {
    if (title.includes(lowerQuery)) score += 12;
    else if (body.includes(lowerQuery)) score += 6;
  }

  for (const term of terms) {
    if (title.includes(term)) {
      score += 4;
    } else if (titleWords.some((tw) => fuzzyTokenMatch(term, tw))) {
      score += 3;
    }
    if (body.includes(term)) score += 1.5;
  }

  return score;
}

function searchEcgLab(lowerQuery: string, terms: string[]): RankedAnswer[] {
  if (terms.length === 0) return [];
  const hits: RankedAnswer[] = [];

  for (const p of ECG_LAB_PATTERNS) {
    const titleText = `${p.id} ${p.shortName} ${p.name} ${p.category}`;
    const bodyText = `${p.lead} ${p.clue} ${p.rhythm} ${p.pWave} ${p.prInterval} ${p.qrsDuration} ${p.stT} ${p.criteria.join(" ")} ${p.pearl}`;
    const score = scoreWithFuzzy(lowerQuery, terms, titleText, bodyText);
    if (score >= 4) {
      hits.push({
        score: score + 2.5,
        title: p.name,
        category: `ECG Lab · ${p.lead}`,
        href: "/ecg-lab",
        body: [
          `**HR:** ${p.hr} bpm · **PR:** ${p.prInterval} · **QRS:** ${p.qrsDuration}`,
          `**Key criteria:** ${p.criteria[0]} ${p.criteria[1] ?? ""}`.trim(),
          `**Tip:** ${p.pearl}`,
        ].join("\n"),
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, 2);
}

function searchGuides(
  lowerQuery: string,
  terms: string[]
): (RankedAnswer & { followUp?: string })[] {
  const hits: (RankedAnswer & { followUp?: string })[] = [];
  for (const ref of INAYA_GUIDES) {
    let score = 0;
    const lowerTitle = ref.title.toLowerCase();
    const titleWords = lowerTitle.split(/[^a-z0-9+/]+/).filter((w) => w.length >= 2);
    if (lowerQuery.length >= 4 && lowerTitle.includes(lowerQuery)) score += 12;

    for (const t of terms) {
      if (ref.keywords.some((kw) => kw === t)) {
        score += 5;
      } else if (ref.keywords.some((kw) => fuzzyTokenMatch(t, kw))) {
        score += 4;
      }
      if (lowerTitle.includes(t)) score += 3;
      else if (titleWords.some((tw) => fuzzyTokenMatch(t, tw))) score += 2;
    }

    if (
      (lowerQuery.includes(" vs ") || lowerQuery.includes("difference")) &&
      ref.keywords.includes("vs") &&
      score >= 4
    ) {
      score += 8;
    }

    if (score >= 4.5) {
      hits.push({
        score: score + 2,
        title: ref.title,
        category: ref.category,
        href: ref.href,
        body: ref.body,
        followUp: ref.followUp,
      });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 2);
}

async function searchAllSheets(
  lowerQuery: string,
  terms: string[]
): Promise<RankedAnswer[]> {
  if (terms.length === 0) return [];

  const [quizRes, ecgRes, echoRes, videoRes] = await Promise.allSettled([
    getQuestionBank(),
    getEcgAnswers(),
    getEchoAnswers(),
    getYouTubeVideos(),
  ]);

  const ranked: RankedAnswer[] = [];

  if (quizRes.status === "fulfilled") {
    const bank = quizRes.value;
    const pool = bank.configured
      ? bank.questions.filter((q) => q.source === "sheet")
      : bank.questions;

    for (const q of pool) {
      const answerText = q.options[q.correctIndex] ?? "";
      const titleText = `${q.topic} ${q.subject}`;
      const bodyText = `${q.question} ${q.options.join(" ")} ${answerText} ${q.explanation}`;
      const score = scoreWithFuzzy(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        ranked.push({
          score: score + 1,
          title: q.topic || q.subject || "Practice Question",
          category: "Question Bank",
          href: "/ai-mock-tests",
          body: [
            `Q: ${q.question}`,
            `**Answer:** ${answerText}`,
            q.explanation && q.explanation !== `Correct option: ${answerText}.`
              ? q.explanation
              : "",
          ]
            .filter(Boolean)
            .join("\n"),
        });
      }
    }
  }

  if (ecgRes.status === "fulfilled" && ecgRes.value.found) {
    for (const rec of ecgRes.value.records) {
      const detailText = rec.details.map((d) => `${d.label}: ${d.value}`).join(" · ");
      const titleText = `${rec.caseLabel} ${rec.answer} ${rec.category}`;
      const bodyText = `${rec.matchKeys.join(" ")} ${rec.question} ${rec.explanation} ${detailText}`;
      const score = scoreWithFuzzy(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        ranked.push({
          score: score + 2,
          title: rec.caseLabel || rec.answer || "ECG Case",
          category: "ECG Library",
          href: "/ecg-library",
          body: [
            rec.answer ? `**Interpretation:** ${rec.answer}` : "",
            detailText,
            rec.explanation,
          ]
            .filter(Boolean)
            .join("\n"),
        });
      }
    }
  }

  if (echoRes.status === "fulfilled" && echoRes.value.found) {
    for (const rec of echoRes.value.records) {
      const detailText = rec.details.map((d) => `${d.label}: ${d.value}`).join(" · ");
      const optionsText = rec.options.map((o) => `${o.label}. ${o.text}`).join(" ");
      const titleText = `${rec.caseLabel} ${rec.category} ${rec.answer}`;
      const bodyText = `${rec.matchKeys.join(" ")} ${rec.question} ${optionsText} ${rec.explanation} ${detailText}`;
      const score = scoreWithFuzzy(lowerQuery, terms, titleText, bodyText);
      if (score >= 4) {
        ranked.push({
          score: score + 2,
          title: rec.caseLabel || rec.answer || "Echo Case",
          category: "Echo Library",
          href: "/echo-library",
          body: [
            rec.question ? `Q: ${rec.question}` : "",
            rec.answer ? `**Answer:** ${rec.answer}` : "",
            detailText,
            rec.explanation,
          ]
            .filter(Boolean)
            .join("\n"),
        });
      }
    }
  }

  if (videoRes.status === "fulfilled" && videoRes.value.configured) {
    for (const video of videoRes.value.items) {
      const titleText = `${video.title} ${video.subject} ${video.section}`;
      const score = scoreWithFuzzy(lowerQuery, terms, titleText, video.description);
      if (score >= 4) {
        const isEcho = video.section.toLowerCase().includes("echo");
        ranked.push({
          score,
          title: video.title,
          category: isEcho ? "Echo Videos" : "Animation Lab",
          href: isEcho ? "/echo-library" : "/animation-lab",
          body: video.description || `${video.section} video lesson`,
        });
      }
    }
  }

  return ranked.sort((a, b) => b.score - a.score).slice(0, 3);
}

async function searchDriveFilesIfConfigured(
  terms: string[]
): Promise<ChatSource[]> {
  if (!getDriveApiKey() || terms.length === 0) return [];

  const matched: ChatSource[] = [];
  const subjectEntries = Object.entries(SUBJECT_DRIVE_FOLDERS);
  const results = await Promise.allSettled(
    subjectEntries.map(([, folderId]) =>
      getDriveFolderContents(folderId, { recursive: true, maxDepth: 2 })
    )
  );

  for (const res of results) {
    if (res.status !== "fulfilled" || !res.value.configured) continue;
    for (const file of res.value.items) {
      const hay = `${file.displayName} ${file.noteTypeLabel} ${file.folderPath}`.toLowerCase();
      if (terms.some((term) => term.length >= 3 && hay.includes(term))) {
        matched.push({
          title: file.displayName,
          category: file.noteTypeLabel,
          href: file.viewUrl,
          external: true,
        });
      }
      if (matched.length >= 3) return matched;
    }
  }

  return matched;
}

/**
 * 100% self-contained Inaya AI engine — zero external LLM APIs, zero quota limits,
 * instant responses forever!
 */
export async function POST(request: Request) {
  const rl = chatLimiter.check(getClientIp(request));
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Whoa slow down! Give me a second to breathe. 😤",
        messages: ["Whoa slow down! Give me a second to breathe. 😤"],
        mood: "angry",
      },
      {
        status: 429,
        headers: rateLimitHeaders(rl),
      }
    );
  }

  const parsed = await readJsonBody<{ message?: unknown; history?: unknown }>(
    request,
    16_384
  );
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status, headers: rateLimitHeaders(rl) }
    );
  }

  const rawMessage =
    typeof parsed.data.message === "string" ? parsed.data.message.trim() : "";
  const history: ChatHistoryTurn[] = Array.isArray(parsed.data.history)
    ? parsed.data.history
        .filter(
          (t): t is ChatHistoryTurn =>
            Boolean(t) &&
            typeof t === "object" &&
            ((t as ChatHistoryTurn).role === "user" ||
              (t as ChatHistoryTurn).role === "assistant") &&
            typeof (t as ChatHistoryTurn).text === "string" &&
            (t as ChatHistoryTurn).text.length <= 800
        )
        .slice(-10)
    : [];

  if (!rawMessage || rawMessage.length > 400) {
    return NextResponse.json(
      { error: "Keep it short (under 400 characters), please! 😊" },
      { status: 400 }
    );
  }

  const recentAssistantTexts = history
    .filter((t) => t.role === "assistant")
    .map((t) => t.text);
  const lastAssistantText = recentAssistantTexts[recentAssistantTexts.length - 1] ?? "";

  // 1. SAFETY & EMOTIONAL INTELLIGENCE — detect crisis, depressed, lonely, scared, etc. first!
  const detectedMood = detectUserMood(rawMessage);
  if (detectedMood === "crisis") {
    const safeReply = buildMoodResponse("crisis", recentAssistantTexts);
    if (safeReply) {
      return NextResponse.json({
        answer: safeReply.messages.join("\n\n"),
        messages: safeReply.messages,
        mood: safeReply.mood,
        quickReplies: [],
        sources: [],
      });
    }
  }

  // 2. Live inline cardiology calculator ("map 120/80", "hr 4 boxes", "ef 120 50", "qtc 420 hr 75")
  const calcHit = tryInlineCalculator(rawMessage);
  if (calcHit) {
    return NextResponse.json({
      answer: calcHit.messages.join("\n\n"),
      messages: calcHit.messages,
      mood: calcHit.mood,
      quickReplies: calcHit.quickReplies ?? [],
      sources: calcHit.sources ?? [],
    });
  }

  // 3. Interactive 30-question Viva Quiz grading
  const quizResult = maybeGradeQuiz(rawMessage, lastAssistantText);
  if (quizResult) {
    return NextResponse.json({
      answer: quizResult.messages.join("\n\n"),
      messages: quizResult.messages,
      mood: quizResult.mood,
      quickReplies: quizResult.quickReplies ?? [],
      sources: quizResult.sources ?? [],
    });
  }

  // 4. Explicit year / notes navigation
  const navHit = matchSiteNavigation(rawMessage, lastAssistantText);
  if (navHit) {
    return NextResponse.json({
      answer: navHit.messages.join("\n\n"),
      messages: navHit.messages,
      mood: navHit.mood,
      quickReplies: navHit.quickReplies ?? [],
      sources: navHit.sources ?? [],
    });
  }

  // 5. Mood & persona modes (flirting, singing, roasting, angry/funny motivation,
  //    depressed, lonely, scared, sad, stressed, doubtful, advice, playful)
  if (detectedMood) {
    const moodReply = buildMoodResponse(detectedMood, recentAssistantTexts);
    if (moodReply) {
      return NextResponse.json({
        answer: moodReply.messages.join("\n\n"),
        messages: moodReply.messages,
        mood: moodReply.mood,
        quickReplies: moodReply.quickReplies ?? [],
        sources: moodReply.sources ?? [],
      });
    }
  }

  // 6. Natural conversation, viva trigger, greetings, jokes, Hinglish, scolding
  const convo = matchConversation(rawMessage, recentAssistantTexts);
  if (convo) {
    return NextResponse.json({
      answer: convo.messages.join("\n\n"),
      messages: convo.messages,
      mood: convo.mood,
      quickReplies: convo.quickReplies ?? [],
      sources: convo.sources ?? [],
    });
  }

  // 5. Obvious off-topic chatter
  if (OFF_TOPIC_REGEX.test(rawMessage.toLowerCase())) {
    const shout = getOffTopicShout(recentAssistantTexts);
    return NextResponse.json({
      answer: shout.messages.join("\n\n"),
      messages: shout.messages,
      mood: shout.mood,
      quickReplies: shout.quickReplies ?? [],
      sources: shout.sources ?? [],
    });
  }

  // 6. Fuzzy cardiology knowledge + ECG Lab + live Sheets & Drive search
  const { lowerQuery, terms } = extractTerms(rawMessage);
  const guideHits = searchGuides(lowerQuery, terms);
  const ecgLabHits = searchEcgLab(lowerQuery, terms);
  const cacheKey = lowerQuery.slice(0, 120);
  const { sheetHits, driveSources } = await chatSearchCache.getOrLoad(
    cacheKey,
    async () => {
      const [sheets, drive] = await Promise.all([
        searchAllSheets(lowerQuery, terms),
        searchDriveFilesIfConfigured(terms),
      ]);
      return { sheetHits: sheets, driveSources: drive };
    }
  );
  const libraryHits = searchStudyLibrary(rawMessage, 3);

  const combinedAnswers = [...guideHits, ...ecgLabHits, ...sheetHits]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const sources: ChatSource[] = [];
  const seenHref = new Set<string>();
  const addSource = (src: ChatSource) => {
    const key = `${src.href}::${src.title}`;
    if (seenHref.has(key)) return;
    seenHref.add(key);
    sources.push(src);
  };
  combinedAnswers.forEach((h) =>
    addSource({ title: h.title, category: h.category, href: h.href, external: h.external })
  );
  libraryHits.forEach((h) =>
    addSource({ title: h.title, category: h.category, href: h.href, external: false })
  );
  driveSources.forEach(addSource);

  if (
    combinedAnswers.length === 0 &&
    libraryHits.length === 0 &&
    driveSources.length === 0
  ) {
    const shout = getOffTopicShout(recentAssistantTexts);
    return NextResponse.json({
      answer: shout.messages.join("\n\n"),
      messages: shout.messages,
      mood: shout.mood,
      quickReplies: shout.quickReplies ?? [],
      sources: shout.sources ?? [],
    });
  }

  const top = combinedAnswers[0];
  const bubbles: string[] = [];

  if (top) {
    bubbles.push(`**${top.title}**\n${top.body}`);
    const maybeFollowUp =
      "followUp" in top && typeof top.followUp === "string"
        ? top.followUp
        : null;
    if (maybeFollowUp) {
      bubbles.push(maybeFollowUp);
    } else if (combinedAnswers.length > 1) {
      bubbles.push(`Also see **${combinedAnswers[1].title}** below. 👇`);
    }
  } else if (libraryHits[0]) {
    bubbles.push(`**${libraryHits[0].title}**\n${libraryHits[0].snippet}`);
  } else {
    bubbles.push("Found a few matching files for you below! 📚");
  }

  return NextResponse.json({
    answer: bubbles.join("\n\n"),
    messages: bubbles,
    mood: "happy",
    quickReplies: top?.category.includes("ECG Lab")
      ? ["Quiz me", "Normal intervals", "RBBB vs LBBB"]
      : ["Quiz me", "Echo views", "Cath Lab views"],
    sources: sources.slice(0, 4),
  });
}
