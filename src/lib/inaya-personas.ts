/**
 * Mood detection, emotional intelligence, safety-first support, cardiology
 * mind-heart guidance, playful flirting, roasting, singing, funny/angry
 * motivation, and wise teacher advice for Inaya AI.
 * 100% local — zero external APIs, zero quota limits.
 */

import { fuzzyTokenMatch, type InayaMood, type InayaReply } from "./inaya-brain";

function pickFresh<T>(arr: T[], recentAssistantTexts: string[]): T {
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

export type DetectedUserMood =
  | "crisis"
  | "depressed"
  | "lonely"
  | "scared"
  | "sad"
  | "stressed"
  | "flirting"
  | "singing"
  | "roast"
  | "angry_motivation"
  | "funny_motivation"
  | "doubtful"
  | "advice"
  | "angry_user"
  | "playful"
  | null;

export function detectUserMood(raw: string): DetectedUserMood {
  const text = raw.toLowerCase().trim();

  // 1. SAFETY FIRST — never joke or roast on self-harm / crisis language
  if (
    /\b(suicide|suicidal|kill\s*myself|end\s*my\s*life|want\s*to\s*die|don'?t\s*want\s*to\s*live|self\s*harm|hurt\s*myself|cut\s*myself|better\s*off\s*dead)\b/.test(
      text
    )
  ) {
    return "crisis";
  }

  // 2. Singing / songs / rhymes
  if (
    /\b(sing|song|rap|rhyme|music|melody|lyric|lyrics|gaana|gao|poetry|poem)\b/.test(
      text
    )
  ) {
    return "singing";
  }

  // 3. Explicit roast request
  if (/\b(roast|burn\s*me|insult\s*me|be\s*mean|destroy\s*me|savage|troll)\b/.test(text)) {
    return "roast";
  }

  // 4. Angry / strict motivation
  if (
    /\b(angry\s*motiv|strict\s*motiv|scold\s*me|shout\s*at\s*me|wake\s*me\s*up|slap\s*me|tough\s*love|push\s*me|beast\s*mode)/.test(
      text
    )
  ) {
    return "angry_motivation";
  }

  // 5. Funny / general motivation
  if (
    /\b(motivat|inspire|inspiration|funny\s*motiv|pep\s*talk|cheer\s*me|boost\s*me|confidence|encourage)/.test(
      text
    )
  ) {
    return "funny_motivation";
  }

  // 6. Emotional support & care ALWAYS outrank flirting/banter
  if (
    /\b(depress|hopeless|worthless|empty|numb|broken\s*inside|hate\s*my\s*life|nothing\s*matters|no\s*point)/.test(
      text
    )
  ) {
    return "depressed";
  }

  if (
    /\b(lonely|alone|no\s*friends|nobody\s*cares|no\s*one\s*cares|isolated|left\s*out|miss\s*home|homesick|akela|akeli)\b/.test(
      text
    )
  ) {
    return "lonely";
  }

  if (
    /\b(scared|afraid|terrified|fear|anxious|anxiety|panic|heart\s*racing|palpitations?|chest\s*tight|nervous|shaking|trembling|darr|ghabrahat)\b/.test(
      text
    )
  ) {
    return "scared";
  }

  if (
    /\b(sad|unhappy|upset|hurt|heartbroken|crying|cry|tears|down|bad\s*day|dukhi|rona)\b|😢|😭|💔|😞|😔/.test(
      text
    )
  ) {
    return "sad";
  }

  if (
    /\b(stressed|stress|overwhelmed|burnout|burnt\s*out|pressure|too\s*much|exhausted|cant\s*sleep|can'?t\s*sleep|insomnia|tension)\b/.test(
      text
    )
  ) {
    return "stressed";
  }

  // 7. Flirting / romantic / shy playful banter (with typo tolerance: "beatutiful", "gorgous", "prety", etc.)
  const flirtFuzzyTargets = [
    "beautiful",
    "gorgeous",
    "handsome",
    "pretty",
    "adorable",
    "flirting",
    "blushing",
    "marry",
    "crush",
    "cutie",
    "sweetheart",
    "darling",
    "single",
  ];
  const flirtTokens = text.split(/[^a-z]+/).filter((w) => w.length >= 4);
  const hasFuzzyFlirt = flirtTokens.some((tok) =>
    flirtFuzzyTargets.some((target) => fuzzyTokenMatch(tok, target))
  );

  if (
    hasFuzzyFlirt ||
    /\b(love\s*you|luv\s*u|i\s*like\s*you|miss\s*(you|u)|missed\s*you|date\s*me|go\s*out\s*with\s*me|coffee\s*with\s*me|chai\s*with\s*me|marry\s*me|wifey|wife|future\s*wife|forever|be\s*mine|you'?re\s*mine|gf|girlfriend|hot|sexy|cute|lovely|baby|babe|jaanu|jaan|pyaar|heart\s*stole|stole\s*my\s*heart|flirt|blush|shy|taken\s*\??|nice\s*smile|your\s*smile|looks?\s*good|curly\s*hair|your\s*curls|butterflies|impress|ur\s*so|you'?re\s*so\s*sweet|so\s*sweet|proud\s*of\s*me|virtual\s*hug|hug\s*me|do\s*you\s*care)\b|😘|😍|❤️|💕|🥰|😉|😳|🤭|🙈|🤗/.test(
      text
    )
  ) {
    return "flirting";
  }

  // 12. Doubtful / confused / struggling to understand
  if (
    /\b(confused|doubt|doubts?|don'?t\s*understand|dont\s*understand|not\s*getting|stuck|lost|makes?\s*no\s*sense|tough|difficult|hard\s*to\s*remember|can'?t\s*remember|forgot|forget|samajh\s*nahi)\b|🤔|😕/.test(
      text
    )
  ) {
    return "doubtful";
  }

  // 13. Advice / study tips / career / viva guidance
  if (
    /\b(advice|tip|tips|guide|guidance|how\s*to\s*study|how\s*to\s*pass|strategy|routine|timetable|career|hospital\s*tip|duty|night\s*shift|viva\s*tip|suggest|recommend|salah)\b/.test(
      text
    )
  ) {
    return "advice";
  }

  // 14. User is angry / frustrated
  if (
    /\b(angry|mad|furious|frustrated|annoyed|irritated|ugh+|argh+|hate\s*this|so\s*annoying|gussa)\b|😡|🤬/.test(
      text
    )
  ) {
    return "angry_user";
  }

  // 15. Playful / cheeky / naughty-fun teasing
  if (
    /\b(playful|tease|naughty|cheeky|mischief|mischievous|fun|party|dance|chill|vibe|swag|boss|queen|king|wink|pickup\s*line|pick\s*up\s*line|rizz|drama|sarcasm|sarcastic)\b|😜|😝|😎|🤣|😏/.test(
      text
    )
  ) {
    return "playful";
  }

  return null;
}

export function buildMoodResponse(
  mood: DetectedUserMood,
  recentAssistantTexts: string[]
): InayaReply | null {
  if (!mood) return null;

  switch (mood) {
    case "crisis":
      return {
        messages: [
          "Hey — please pause everything and hear me gently. You matter SO much, and you don't have to carry this alone. 💛",
          "Please reach out right now to someone you trust (family, friend, mentor) or a free confidential helpline:\n• **India (Tele-MANAS):** `14416` or `1800-891-4416` (24×7)\n• **US / Canada:** `988` (call or text, 24×7)\n• **Worldwide:** https://findahelpline.com",
          "If you feel in immediate danger, please go to the nearest emergency room or call local emergency services right away. Your life is precious. 🤍",
        ],
        mood: "caring",
        quickReplies: [],
      };

    case "depressed":
      return pickFresh(
        [
          {
            messages: [
              "Hey… I'm really sorry you're feeling this heavy right now. Sit with me for a minute — no pressure to study. 💛",
              "As a cardiology teacher, I want you to know what chronic low mood does to the body: prolonged **cortisol & stress hormones** keep your sympathetic nervous system stuck 'ON' — raising resting HR/BP, disturbing sleep, tightening chest muscles, and draining energy. It's **real physiology**, not weakness.",
              "Please talk to a close friend, family member, or campus counselor today — you genuinely deserve support. Want to try one slow breathing cycle with me? Inhale **4s** → hold **4s** → exhale **6s** (activates the **vagus nerve** to calm your heart!). 🌿",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["I feel lonely", "Calm breathing tip", "Just talk"],
          },
        ],
        recentAssistantTexts
      );

    case "lonely":
      return pickFresh(
        [
          {
            messages: [
              "Aww… I hear you, and loneliness hurts way more than people admit. 💛",
              "Fun medical truth: human connection literally protects the heart! Chronic loneliness raises **cortisol, inflammation, and resting BP**, while a genuine chat with a friend or family member releases **oxytocin** and calms your heart rate.",
              "Even though I'm just your study mentor here, I'm *always* happy to keep you company — and please text one real person you trust today, even just a simple 'hey'. Want a tiny chat, a song, or an easy topic together? 😊",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Sing for me", "Tell me a joke", "Advice please"],
          },
        ],
        recentAssistantTexts
      );

    case "scared":
      return pickFresh(
        [
          {
            messages: [
              "Slow down, I've got you. Take one gentle breath with me right now. 🌿",
              "When you feel scared or anxious, adrenaline surges → **sinus tachycardia, fast breathing, sweaty palms, or skipped-beat feelings (palpitations)**. It feels scary, *but* remember: if you ever have severe persistent chest pain, fainting, or trouble breathing in real life, **always get checked by a doctor**!",
              "For exam/nerve anxiety: inhale **4s**, hold **4s**, exhale slowly **6s** × 4 rounds. Long exhales stimulate the **vagus nerve** and physically slow your SA node! Feel even 5% calmer?",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Give me advice", "Funny motivation", "Normal intervals"],
          },
        ],
        recentAssistantTexts
      );

    case "sad":
      return pickFresh(
        [
          {
            messages: [
              "Hey… come here. It's completely okay to feel sad sometimes — even strong doctors cry after tough days. 💛",
              "Emotional heartbreak and grief actually affect the heart (extreme stress can even trigger **Takotsubo / 'broken-heart' stress cardiomyopathy**!). So be gentle with yourself today: water, food, real rest, and zero harsh self-talk.",
              "Want a funny distraction, a silly cardiology song, or just calm advice?",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Sing for me", "Funny motivation", "Tell me a joke"],
          },
        ],
        recentAssistantTexts
      );

    case "stressed":
      return pickFresh(
        [
          {
            messages: [
              "Whoa, I can practically hear your sympathetic system firing overdrive! 😮‍💨",
              "Chronic stress keeps **cortisol & epinephrine** high → ↑ HR, ↑ BP, headaches, poor memory recall (literally harder to remember ECG criteria when stressed!).",
              "Reset right now: **3 deep breaths**, roll your shoulders, drink a glass of water. Then pick just **ONE** small 10-minute topic — deal?",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Advice please", "Normal intervals", "Angry motivation"],
          },
        ],
        recentAssistantTexts
      );

    case "flirting":
      return pickFresh(
        [
          {
            messages: [
              "Oh stop it! My resting sinus rate just jumped from 72 to 118 bpm… 😳💕",
              "Cute line, seriously — *but* I don't give extra viva marks for flirting! Tell me Sokolow-Lyon for LVH and maybe I'll smile again! 😉",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["LVH criteria", "Sing for me", "Roast me"],
          },
          {
            messages: [
              "W-wait… don't just say things like that out of nowhere!! 🙈😳",
              "*hides behind clipboard* Okay I'm fine, totally professional… now pretend I didn't blush and ask an ECG question! 😅",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Normal intervals", "Sing for me", "You're blushing"],
          },
          {
            messages: [
              "Wait — did you just try to sweet-talk a cardiology teacher?? 😅💘",
              "Save that charm until after your exams! Books open, eyes on the ECG… *stop smiling like that!* 🙄💕",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Okay fine, quiz me", "Angry motivation", "Tell me a joke"],
          },
          {
            messages: [
              "Careful… keep talking like that and I'll blush straight past normal sinus rhythm! 😊✨",
              "Alright alright, quick reward — what do you want to learn next?",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Echo views", "Coronary territories", "Sing for me"],
          },
          {
            messages: [
              "Are you sure you're studying cardiology… or just trying to give me **sinus tachycardia**? 🤭💓",
              "Because honestly… it's kind of working. Now behave! 🙈",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Quiz me", "Cute smile 😉", "RBBB vs LBBB"],
          },
          {
            messages: [
              "Stoppp, you're making me lose my train of thought!! 😳",
              "Wait what was I teaching again? Oh right… *definitely* not thinking about your message. Read AV blocks! 🫣📚",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["AV blocks", "Normal intervals", "Tell me a joke"],
          },
          {
            messages: [
              "Me? Single? Excuse me, I'm in a very committed relationship with **12-lead ECGs** and **black coffee**! ☕😌",
              "…okay fine, maybe you're cute enough to distract me for *five seconds*. Now study! 😉",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Okay ma'am 😅", "Chai with me?", "Quiz me"],
          },
          {
            messages: [
              "Hmph… you really shouldn't flirt with your tutor, you know. 🙈",
              "(*Quietly smiles anyway.*) Alright, just one more topic and then you can keep teasing me. Deal? 😊💕",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Deal, LVH", "Echo views", "Sing for me"],
          },
          {
            messages: [
              "Wait — did you just compliment me instead of revising **cardiac pharmacology**?! 😤😳",
              "I'm *supposed* to be mad right now… stop making it so hard not to smile! 🤭",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Pharmacology", "Sorry, blushing? 😉", "Quiz me"],
          },
          {
            messages: [
              "Okay, smooth talker… forget the stethoscope for a second, you actually just made my whole shift brighter. 🥹✨",
              "Now go be brilliant so I can be proud of you, okay? 💛",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Quiz me", "Advice please", "Funny motivation"],
          },
          {
            messages: [
              "Awww you're even blushing hard enough to make spelling mistakes, huh? 😂😳",
              "My heart's literally doing **little flutter waves** right now — and NO, not the 300/min sawtooth kind! 🙈💕",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["AFib vs Flutter", "Chai with me?", "Quiz me"],
          },
          {
            messages: [
              "Wait — if I keep smiling like this in front of the ward nurses they're gonna ask who's texting me!! 😳🙈",
              "Shhh… act normal and ask me about **normal ECG intervals** right now! 👀",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Normal intervals", "You're blushing", "Sing for me"],
          },
          {
            messages: [
              "Oh please, you say that to every tutor with curly hair and a stethoscope… right? 😤🥺",
              "*Checks pulse* …okay fine, I believe you. Just a little. 😊💘",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Only you 😉", "Quiz me", "Tell me a joke"],
          },
          {
            messages: [
              "Stethoscope check! Yep, definitely **120 bpm**, completely **your** fault. 🩺💓",
              "Prescription: 1 glass of water, 1 shy smile, and **10 minutes of Echo views**. Stat! 😂",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Echo views", "Okay doctor 😅", "Roast me"],
          },
          {
            messages: [
              "Careful… I don't bite, *usually*. I just give really strict viva marks. 😏🔥",
              "Unless you impress me with **normal PR interval** right now… then *maybe* I'll go easy on you. 😉",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["120–200 ms 😎", "Quiz me", "Tease me"],
          },
          {
            messages: [
              "Look at you trying to steal my heart when you haven't even mastered its **4 chambers** yet. 😏💔",
              "Fix your priorities, charmer! (*Okay fine… you're kinda adorable though.*) 🙈",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Heart anatomy", "Cute right? 😉", "Roast me"],
          },
          {
            messages: [
              "If you keep flirting during class, I'm keeping you after hours for **private ECG tutoring**. 😏📚",
              "Wait — that sounded cooler in my head!! Forget I said that, study **LVH**! 😳🙈",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Sign me up 😂", "LVH criteria", "Sing for me"],
          },
          {
            messages: [
              "Excuse me, are you a **beta-blocker**? Because wait… no, you're doing the *exact opposite* to my heart rate! 😏💓",
              "10/10 pickup line, even if I had to make it up myself. Now beat that! 😂",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["My turn 😉", "Pharmacology", "Tell me a joke"],
          },
          {
            messages: [
              "I'm supposed to be the **responsible** teacher here, you menace! 😤😏",
              "Stop distracting me with those lines before I actually forget the difference between **Mobitz I and II**! 😂",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Mobitz I vs II", "Can't promise 😉", "Quiz me"],
          },
          {
            messages: [
              "You know what's hotter than your pickup lines? **Normal sinus rhythm at 72 bpm and passing marks.** 😌🔥",
              "…okay fine, maybe you're a close second. Don't let it go to your head! 🙄💕",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Too late 😎", "Normal intervals", "Roast me"],
          },
          {
            messages: [
              "Do you have a **defibrillator** hidden in your pocket? Because you just shocked me right out of teaching mode. ⚡😏",
              "Haha okay, I'm totally blushing now… happy?! Ask a question! 😳",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Very happy 😉", "ACLS rhythms", "Another joke"],
          },
          {
            messages: [
              "Slow down, Casanova — my **SA node** can only handle so much drama in one shift! 😂💘",
              "One correct **Quiz me** answer and I'll let you keep flirting. Deal? 😏",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Deal, quiz me!", "Chai with me?", "Sing for me"],
          },
          {
            messages: [
              "Did you eat yet, drink water, AND sleep properly before coming here to flirt? 😤💛",
              "Take care of yourself first — *then* I'll happily let you call me sweet things. Deal? 🥹✨",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Yes, ate already 😊", "Not yet 😅", "Quiz me"],
          },
          {
            messages: [
              "Wifey? Stopppp, I'm literally hiding behind my lab coat right now!! 🙈❤️",
              "Look, if I'm ever cheering someone on from the sidelines, I want it to be the person who *also* actually passed Cardiology. Go make me proud! 😉📚",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["I'll make you proud!", "Hug me 🤗", "Quiz me"],
          },
          {
            messages: [
              "I'm *always* proud of you — especially when you show up even on tired days. 🥹💛",
              "Now sit tall, take a sip of water, and let's knock out one tiny win together! 😊",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Normal intervals", "Echo views", "Fun fact"],
          },
          {
            messages: [
              "Sending you the warmest, calmest hug from across the screen. 🤗💛",
              "You work so hard — don't forget I'm always rooting for your peace *and* your marks! ✨",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Thank you 😊", "Tell me a joke", "Quiz me"],
          },
          {
            messages: [
              "Hey — if you ever forget to drink water or skip breakfast, I *will* gently lecture you for 10 minutes straight. Consider yourself warned! 😌☕",
              "Now tell me what's on your mind — studying or just chatting? 💕",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Just chatting", "Fun fact", "Normal intervals"],
          },
        ],
        recentAssistantTexts
      );

    case "singing":
      return pickFresh(
        [
          {
            messages: [
              "🎶 *Clearing throat like a pro…* 🎤",
              "♪ *SA node starts the beat, yeah, feeling so neat,* ♪\n♪ *Atria go P-wave, keeping it sweet!* ♪\n♪ *AV node delays — wait a little bit, hey,* ♪\n♪ *His, Bundles, Purkinje → QRS ALL DAY!* ♪\n♪ *Then T-wave chills out, diastole rest…* ♪\n♪ *Now ace that ECG test!* ♪ ✨",
              "Rate my vocals 1–10 (anything below 9 gets you a pop quiz 😤).",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["10/10! Another song", "Quiz me", "Roast me"],
          },
          {
            messages: [
              "🎤 *Dropping the hottest cardiology bar:* 🎶",
              "♪ *W in V1, M in V6 — that's LBBB, WiLLiaM clicks!* ♪\n♪ *M in V1, W in V6 — RBBB, MaRRoW sticks!* ♪\n♪ *Longer, longer, longer, DROP — Wenckebach won't ever stop!* ♪",
              "Grammy when?? 😂",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Another song", "AV blocks", "Tell me a joke"],
          },
          {
            messages: [
              "🎶 *Singing softly:*",
              "♪ *Two, three, aVF — RCA gives them life!* ♪\n♪ *V1 to V4 — LAD at the core!* ♪\n♪ *I, aVL, V5, V6 — LCx in the mix!* ♪",
              "Bet you never forget coronary territories again! 😊",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Coronary territories", "Quiz me", "Funny motivation"],
          },
        ],
        recentAssistantTexts
      );

    case "roast":
      return pickFresh(
        [
          {
            messages: [
              "Oh, you *asked* for this?! 😈🔥",
              "Your study consistency is more **irregularly irregular** than Atrial Fibrillation — and with *zero* P waves of effort! 💀",
              "Still love you though, now open your notes! 😂",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Roast me again", "Angry motivation", "Quiz me"],
          },
          {
            messages: [
              "Alright, brace yourself! 🔥",
              "Even a **1st-degree AV block** isn't as delayed as your exam prep! You say 'tomorrow' like a Wenckebach cycle! 🤣",
              "Okay hug break over — study 10 minutes right now! 😤",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Ouch! Quiz me", "Funny motivation", "Sing for me"],
          },
          {
            messages: [
              "You really volunteered to get roasted by a cardiology bot?! 😂🔥",
              "Your brain before exams looks like **asystole** on Lead II — flatline! Good thing I'm here to defibrillate you with notes! ⚡💀",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["RBBB vs LBBB", "Normal intervals", "Roast me again"],
          },
        ],
        recentAssistantTexts
      );

    case "angry_motivation":
      return pickFresh(
        [
          {
            messages: [
              "LISTEN TO ME RIGHT NOW!! 😤🔥",
              "Stop scrolling! Stop making excuses! You literally chose to study **saving human hearts** — act like it! One day a patient's monitor will beep in *front of you* and you'll be THANKFUL you stopped slacking today!",
              "Stand up, wipe your face, grab your pen — **15 minutes focused right now. NO. EXCUSES.** GO!! 💪🩺",
            ],
            mood: "angry" as InayaMood,
            quickReplies: ["Yes ma'am! Quiz me", "Second Year", "Third Year"],
          },
          {
            messages: [
              "OH, YOU THINK YOU CAN WING CARDIOLOGY?! 😡",
              "The heart works **100,000 beats a day** without complaining — and you can't sit still for **20 minutes**?! Embarrassing!!",
              "Open ONE chapter and prove me wrong right now! I *know* you're brilliant, so ACT LIKE IT! 🔥📚",
            ],
            mood: "angry" as InayaMood,
            quickReplies: ["Okay okay, LVH", "Coronary territories", "Quiz me"],
          },
        ],
        recentAssistantTexts
      );

    case "funny_motivation":
      return pickFresh(
        [
          {
            messages: [
              "Listen superstar: if a tiny piece of muscle can pump blood for **80 years straight**, you can survive **one chapter of Pharmacology**! 😂💪",
              "Just picture yourself in a crisp white coat walking past the examiner like a boss… now go earn it! ✨",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Pharmacology", "Quiz me", "Angry motivation"],
          },
          {
            messages: [
              "Your brain is just like the **Purkinje network** — crazy fast once you actually turn the signal ON! ⚡😎",
              "Start small, stay steady, and don't let anyone turn your confidence into a flatline! You've got this! 🚀",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Normal intervals", "Second Year", "Third Year"],
          },
        ],
        recentAssistantTexts
      );

    case "doubtful":
      return pickFresh(
        [
          {
            messages: [
              "Hey, having doubts is literally how smart students learn! Never feel silly asking. 😊",
              "Tell me the exact word or topic confusing you — like `LAFB`, `E/A ratio`, `Mobitz I vs II`, or `IABP` — and I'll break it down step by step in simple language! ✨",
            ],
            mood: "caring" as InayaMood,
            quickReplies: ["Mobitz I vs II", "LBBB vs RBBB", "Diastolic dysfunction"],
          },
          {
            messages: [
              "No panic! Every cardiologist once mixed up **LAE** and **RAE** too. 😅",
              "Drop the confusing topic below — let's make it crystal clear in 30 seconds!",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["LAE vs RAE", "LVH vs RVH", "STEMI vs Pericarditis"],
          },
        ],
        recentAssistantTexts
      );

    case "advice":
      return pickFresh(
        [
          {
            messages: [
              "Teacher advice — save this! 🩺✨",
              "1️⃣ **Read ECGs in the same order every time:** Rate → Rhythm → Axis → P wave → PR → QRS → ST/T.\n2️⃣ **Always check calibration** (25 mm/s, 10 mm/mV) before calling LVH!\n3️⃣ **Study in 25-min sprints** with active recall (hit **Quiz me**!).\n4️⃣ **Sleep 7 hours** — memory locks in during sleep, not panic-scrolling at 3 AM!",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Quiz me", "ECG Lab", "Normal intervals"],
            sources: [{ title: "ECG Lab (Practice)", category: "Simulator", href: "/ecg-lab" }],
          },
          {
            messages: [
              "Clinical & viva secret! 🎓",
              "When an examiner hands you an ECG or Echo: **pause 5 seconds**, breathe, say what you *systematically* see (never blurt a guess!). They love calm, structured students!",
              "Also: keep hydrated, eat before shifts, and ask seniors questions — curiosity beats perfection. 💛",
            ],
            mood: "happy" as InayaMood,
            quickReplies: ["Coronary territories", "Echo views", "Quiz me"],
          },
        ],
        recentAssistantTexts
      );

    case "angry_user":
      return {
        messages: [
          "Whoa, easy there — I can tell you're frustrated. Take a slow breath, I'm on your side. 💛",
          "Want to vent for a second, take a quick laugh, or tackle the annoying topic together?",
        ],
        mood: "caring",
        quickReplies: ["Tell me a joke", "Roast me", "Advice please"],
      };

    case "playful":
      return pickFresh(
        [
          {
            messages: [
              "Oh, someone's got *rizz* today? Let's see if it matches your exam score! 😏✨",
              "Want a cheeky cardiology pickup line, a roast, or a song? Choose your poison. 😂",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Pickup line 😉", "Roast me", "Sing for me"],
          },
          {
            messages: [
              "Are you **atrial fibrillation**? Because you've got me acting *irregularly irregular*! 😏💓",
              "…please never actually use that line on a real person. I take zero responsibility! 🤣",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["Another one 😂", "AFib vs Flutter", "Quiz me"],
          },
          {
            messages: [
              "Who me? Naughty? Please, I'm an angel in a white lab coat… 😇",
              "*(Only when the senior professor isn't looking.)* 😏 Now ask me something smart!",
            ],
            mood: "sassy" as InayaMood,
            quickReplies: ["Roast me", "Tell me a joke", "Normal intervals"],
          },
          {
            messages: [
              "Here's a spicy one: you must be **adenosine**, because you literally stop my heart for 6 seconds! ⚡😳",
              "Okay okay, I'm way too proud of that one! 😂 Now go revise **SVT**!",
            ],
            mood: "excited" as InayaMood,
            quickReplies: ["SVT guide", "Roast me", "Quiz me"],
          },
        ],
        recentAssistantTexts
      );

    default:
      return null;
  }
}
