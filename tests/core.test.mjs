import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

function loadTsModule(relPath, extraRequires = {}) {
  const fullPath = path.resolve(relPath);
  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const mod = { exports: {} };
  const fakeRequire = (spec) => {
    if (spec in extraRequires) return extraRequires[spec];
    throw new Error(`Unexpected require("${spec}") in ${relPath}`);
  };
  new Function("require", "module", "exports", outputText)(
    fakeRequire,
    mod,
    mod.exports
  );
  return mod.exports;
}

const ecgData = loadTsModule("src/lib/ecg-lab-data.ts");
const ecgWaveforms = loadTsModule("src/lib/ecg-lab-waveforms.ts");
const caseAnswerTypes = loadTsModule("src/lib/case-answer-types.ts");
const rateLimit = loadTsModule("src/lib/rate-limit.ts");
const notes = loadTsModule("src/content/notes.ts");
const studySearch = loadTsModule("src/lib/study-search.ts", {
  "@/content/notes": notes,
});
const inayaBrain = loadTsModule("src/lib/inaya-brain.ts");
const inayaPersonas = loadTsModule("src/lib/inaya-personas.ts", {
  "./inaya-brain": inayaBrain,
});
const youtubeLib = loadTsModule("src/lib/youtube.ts", {
  "next/cache": { cacheLife() {}, cacheTag() {} },
  "./rate-limit": rateLimit,
  "./sheets": {},
});
const echoMedia = loadTsModule("src/lib/echo-media-helper.ts", {
  "./youtube": youtubeLib,
});
const echoQuizService = loadTsModule("src/lib/echo-quiz-service.ts", {
  "next/cache": { cacheLife() {}, cacheTag() {} },
  "./drive-config": { CASE_SPREADSHEET_IDS: { echoLibrarySheet: "test-sheet-id" } },
  "./echo-media-helper": echoMedia,
  "./sheets": {
    extractSpreadsheetId: (s) => s,
    getSheetsApiKey: () => null,
  },
});

test("ECG Lab catalog contains all 39 unique patterns", () => {
  const patterns = ecgData.ECG_LAB_PATTERNS;
  assert.equal(patterns.length, 39);
  const ids = new Set(patterns.map((p) => p.id));
  assert.equal(ids.size, 39);

  for (const required of [
    "lvh",
    "rvh",
    "lae",
    "rae",
    "lbbb",
    "rbbb",
    "lafb",
    "lpfb",
    "bifascicular",
    "junctional",
    "pericarditis",
    "wellens",
    "long-qt",
    "digoxin",
    "vfib",
    "asystole",
  ]) {
    assert.ok(ids.has(required), `Missing required ECG pattern: ${required}`);
  }
});

test("All 39 ECG Lab waveforms output finite bounded samples", () => {
  for (const pattern of ecgData.ECG_LAB_PATTERNS) {
    for (let t = 0; t <= 10; t += 0.02) {
      const sample = ecgWaveforms.sampleEcgLabWaveform(pattern.id, t);
      assert.equal(
        Number.isFinite(sample.ecg),
        true,
        `Non-finite ecg for ${pattern.id} at t=${t}`
      );
      assert.equal(
        Number.isFinite(sample.pleth),
        true,
        `Non-finite pleth for ${pattern.id} at t=${t}`
      );
      assert.equal(typeof sample.isRPeak, "boolean");
      assert.ok(
        sample.ecg >= -2 && sample.ecg <= 2,
        `ECG out of bounds (${sample.ecg}) for ${pattern.id}`
      );
    }
  }
});

test("matchCaseAnswer resolves Echo/ECG numbers and avoids false matches", () => {
  const records = [
    {
      id: "1",
      driveFileId: null,
      matchKeys: ["echo 1", "echo1"],
      caseLabel: "Echo1",
      question: "Diagnose the Echo",
      options: [],
      correctOptionIndex: 0,
      answer: "Tetralogy of Fallot",
      explanation: "",
      details: [],
      category: "",
      difficulty: "",
    },
    {
      id: "2",
      driveFileId: null,
      matchKeys: ["ecg 2", "ecg2"],
      caseLabel: "ECG 2",
      question: "",
      options: [],
      correctOptionIndex: null,
      answer: "Torsades-de-Pointes",
      explanation: "",
      details: [],
      category: "",
      difficulty: "",
    },
  ];

  const echoHit = caseAnswerTypes.matchCaseAnswer(
    { id: "file-a", name: "Echo1.mp4", displayName: "Echo1" },
    records
  );
  assert.equal(echoHit?.answer, "Tetralogy of Fallot");

  const ecgHit = caseAnswerTypes.matchCaseAnswer(
    { id: "file-b", name: "ECG-02_strip.png", displayName: "ECG 02" },
    records
  );
  assert.equal(ecgHit?.answer, "Torsades-de-Pointes");

  const miss = caseAnswerTypes.matchCaseAnswer(
    { id: "file-c", name: "Echo99.png", displayName: "Echo99" },
    records
  );
  assert.equal(miss, null);
});

test("createRateLimiter allows up to limit, blocks excess, resets after window", () => {
  const limiter = rateLimit.createRateLimiter({ limit: 3, windowMs: 1000 });
  assert.equal(limiter.check("ip1", 0).allowed, true);
  assert.equal(limiter.check("ip1", 100).allowed, true);
  assert.equal(limiter.check("ip1", 200).allowed, true);

  const blocked = limiter.check("ip1", 300);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSec >= 1);

  // Separate client is unaffected
  assert.equal(limiter.check("ip2", 300).allowed, true);

  // Original client resets once window elapses
  assert.equal(limiter.check("ip1", 1001).allowed, true);
});

test("searchStudyLibrary finds ECG Lab for hypertrophy and caliper queries", () => {
  const hits = studySearch.searchStudyLibrary("lvh rbbb calipers");
  assert.ok(hits.length > 0);
  assert.equal(hits[0].href, "/ecg-lab");
});

test("Inaya AI brain includes 35+ guides, 30 viva questions, calculators & fuzzy match", () => {
  assert.ok(inayaBrain.INAYA_GUIDES.length >= 35);
  assert.equal(inayaBrain.INAYA_VIVA_QUIZ.length, 30);

  // Fuzzy typo matching
  assert.equal(inayaBrain.fuzzyTokenMatch("pericardits", "pericarditis"), true);
  assert.equal(inayaBrain.fuzzyTokenMatch("wenkebach", "wenckebach"), true);
  assert.equal(inayaBrain.fuzzyTokenMatch("furosimide", "furosemide"), true);
  assert.equal(inayaBrain.fuzzyTokenMatch("pizza", "pericarditis"), false);

  // Live inline calculators
  const hrRes = inayaBrain.tryInlineCalculator("hr 4 boxes");
  assert.ok(hrRes?.messages[0].includes("75 bpm"));

  const mapRes = inayaBrain.tryInlineCalculator("map 120/80");
  assert.ok(mapRes?.messages[0].includes("93 mmHg"));

  const qtcRes = inayaBrain.tryInlineCalculator("qtc 400 hr 75");
  assert.ok(qtcRes?.messages[0].includes("447 ms"));

  const coRes = inayaBrain.tryInlineCalculator("co hr 70 sv 65");
  assert.ok(coRes?.messages[0].includes("4.55 L/min"));

  const efRes = inayaBrain.tryInlineCalculator("ef edv 120 esv 50");
  assert.ok(efRes?.messages[0].includes("58.3%"));
});

test("Inaya AI detects moods, safety crisis, and builds persona responses", () => {
  assert.equal(inayaPersonas.detectUserMood("i want to kill myself"), "crisis");
  const crisisReply = inayaPersonas.buildMoodResponse("crisis", []);
  assert.equal(crisisReply?.mood, "caring");
  assert.ok(crisisReply?.messages.join(" ").includes("14416"));
  assert.ok(crisisReply?.messages.join(" ").includes("988"));

  assert.equal(inayaPersonas.detectUserMood("i feel depressed"), "depressed");
  assert.equal(inayaPersonas.detectUserMood("i feel so lonely tonight"), "lonely");
  assert.equal(inayaPersonas.detectUserMood("i am scared and anxious"), "scared");
  assert.equal(inayaPersonas.detectUserMood("you are so cute"), "flirting");
  assert.equal(inayaPersonas.detectUserMood("you are so beatutiful"), "flirting");
  assert.equal(inayaPersonas.detectUserMood("ur gorgous"), "flirting");
  assert.equal(inayaPersonas.detectUserMood("baby"), "flirting");
  assert.equal(inayaPersonas.detectUserMood("wifey"), "flirting");
  assert.equal(inayaPersonas.detectUserMood("give me a virtual hug"), "flirting");
  assert.equal(inayaPersonas.detectUserMood("be naughty"), "playful");
  assert.equal(inayaPersonas.detectUserMood("what is wpw"), null);
  assert.equal(inayaPersonas.detectUserMood("normal heart rate"), null);
  assert.equal(inayaPersonas.detectUserMood("sing me a song"), "singing");
  assert.equal(inayaPersonas.detectUserMood("roast me"), "roast");
  assert.equal(inayaPersonas.detectUserMood("give me angry motivation"), "angry_motivation");
  assert.equal(inayaPersonas.detectUserMood("motivate me please"), "funny_motivation");
  assert.equal(inayaPersonas.detectUserMood("i have a doubt"), "doubtful");
  assert.equal(inayaPersonas.detectUserMood("give me study advice"), "advice");
  assert.equal(inayaPersonas.detectUserMood("what is lvh"), null);

  const song = inayaPersonas.buildMoodResponse("singing", []);
  assert.ok(song && song.messages.length >= 2);
});

test("Echo Library helper handles YouTube standard, Shorts, Unlisted, and Drive images", () => {
  // Standard raw ID
  const std = echoMedia.buildYouTubeEmbedUrl("KSGmlWqz6hA");
  assert.equal(std.youtubeId, "KSGmlWqz6hA");
  assert.equal(std.explicitShort, false);
  assert.ok(std.embedUrl.includes("youtube-nocookie.com/embed/KSGmlWqz6hA"));

  // YouTube Shorts URL → portrait 9:16
  const short = echoMedia.buildYouTubeEmbedUrl("https://www.youtube.com/shorts/Zja_SV-rbUs");
  assert.equal(short.youtubeId, "Zja_SV-rbUs");
  assert.equal(short.explicitShort, true);
  assert.equal(echoMedia.resolveVideoAspectRatio(short.explicitShort), "9:16");

  // Unlisted / watch URL with horizontal dims → 16:9
  const unlisted = echoMedia.buildYouTubeEmbedUrl("https://youtu.be/wPi5T_9etzg");
  assert.equal(unlisted.youtubeId, "wPi5T_9etzg");
  assert.equal(echoMedia.resolveVideoAspectRatio(false, 1280, 720), "16:9");
  assert.equal(echoMedia.resolveVideoAspectRatio(false, 720, 1280), "9:16");

  // Invalid YouTube ID
  assert.equal(echoMedia.buildYouTubeEmbedUrl("bad").embedUrl, null);

  // Google Drive image raw ID & full URL
  const imgRaw = echoMedia.buildDriveImageUrls("13fT-6YnLSQIaIInL4S3tmF6qUYXFEy8s");
  assert.equal(imgRaw.fileId, "13fT-6YnLSQIaIInL4S3tmF6qUYXFEy8s");
  assert.ok(imgRaw.imageUrl.includes("13fT-6YnLSQIaIInL4S3tmF6qUYXFEy8s"));
  assert.ok(imgRaw.fallbackImageUrl.includes("lh3.googleusercontent.com"));

  const imgUrl = echoMedia.buildDriveImageUrls(
    "https://drive.google.com/file/d/13fT-6YnLSQIaIInL4S3tmF6qUYXFEy8s/view?usp=sharing"
  );
  assert.equal(imgUrl.fileId, "13fT-6YnLSQIaIInL4S3tmF6qUYXFEy8s");
  assert.equal(echoMedia.buildDriveImageUrls("nope").imageUrl, null);
});

test("Echo Library parser filters Published (case-insensitive) and strips answers", async () => {
  const rows = [
    ["Quiz_ID", "Media_Type", "Media_ID", "Question", "Answer", "Status"],
    ["Echo001", "video", "KSGmlWqz6hA", "Diagnose Echo", "Normal Echo", "Published"],
    ["Echo002", "Video", "https://youtube.com/shorts/Zja_SV-rbUs", "RWMA?", "Inferior hypokinesia", "published"],
    ["Echo007", "IMAGE", "13fT-6YnLSQIaIInL4S3tmF6qUYXFEy8s", "Diagnose Echo", "Mitral Valve Prolapse", "PUBLISHED"],
    ["Echo008", "image", "1Lbj2Qwg4rFXUO_d0-mvCNsfQHh-c_RNh", "Diagnose Echo", "Pericardial Effusion", "Draft"],
    ["Echo009", "Video", "ojGPkMz34s0", "Diagnose Echo", "Fistula", "draft"],
    ["Echo010", "audio", "invalid", "Bad type", "None", "Published"],
  ];

  const records = await echoQuizService.parseEchoLibraryRows(rows, { detectAspect: false });
  assert.equal(records.length, 3);
  assert.equal(records[0].caseNumber, "Echo Case 001");
  assert.equal(records[0].aspectRatio, "16:9");
  assert.equal(records[1].caseNumber, "Echo Case 002");
  assert.equal(records[1].aspectRatio, "9:16");
  assert.equal(records[2].mediaType, "image");

  // Answer must NOT be leaked in public object
  const pub = echoQuizService.toPublicEchoQuiz(records[0]);
  assert.equal("answer" in pub, false);
  assert.equal(pub.quizId, "Echo001");
});

test("createTieredRateLimiter enforces burst, sustained, and global ceilings", () => {
  const limiter = rateLimit.createTieredRateLimiter({
    burst: { limit: 2, windowMs: 1000 },
    sustained: { limit: 4, windowMs: 5000 },
    global: { limit: 5, windowMs: 5000 },
  });

  assert.equal(limiter.check("a", 0).allowed, true);
  assert.equal(limiter.check("a", 100).allowed, true);

  // 3rd request inside burst window is blocked with scope=burst
  const burstBlock = limiter.check("a", 200);
  assert.equal(burstBlock.allowed, false);
  assert.equal(burstBlock.scope, "burst");
  const hdrs = rateLimit.rateLimitHeaders(burstBlock);
  assert.equal(hdrs["X-RateLimit-Remaining"], "0");
  assert.ok(hdrs["Retry-After"]);

  // After burst expires, sustained limit still tracks client "a" (count 3, 4 allowed; 5 blocked)
  assert.equal(limiter.check("a", 1100).allowed, true);
  assert.equal(limiter.check("a", 1200).allowed, true);
  const sustainedBlock = limiter.check("a", 2300);
  assert.equal(sustainedBlock.allowed, false);
  assert.equal(sustainedBlock.scope, "sustained");

  // Client "b" gets 1 request allowed, then hits global cap of 5
  assert.equal(limiter.check("b", 2300).allowed, true);
  const globalBlock = limiter.check("c", 2300);
  assert.equal(globalBlock.allowed, false);
  assert.equal(globalBlock.scope, "global");
});

test("createGlobalCooldown allows one action per window across all callers", () => {
  const cd = rateLimit.createGlobalCooldown(10_000);
  assert.equal(cd.tryAcquire("echo-quiz", 1000).allowed, true);
  const blocked = cd.tryAcquire("echo-quiz", 2000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.retryAfterSec, 9);
  // Independent key is unaffected
  assert.equal(cd.tryAcquire("other-tag", 2000).allowed, true);
  // After cooldown passes, acquires again
  assert.equal(cd.tryAcquire("echo-quiz", 11_000).allowed, true);
});

test("createSingleflightCache coalesces concurrent callers and caches with TTL", async () => {
  const cache = rateLimit.createSingleflightCache({ ttlMs: 5000, maxEntries: 10 });
  let calls = 0;

  const loader = async () => {
    calls += 1;
    await new Promise((r) => setTimeout(r, 25));
    return { ok: true, count: calls };
  };

  // 50 concurrent callers hit the same key -> loader executes exactly ONCE
  const results = await Promise.all(
    Array.from({ length: 50 }, () => cache.getOrLoad("k1", loader, 1000))
  );
  assert.equal(calls, 1);
  assert.ok(results.every((r) => r.count === 1));

  // Subsequent hit inside TTL serves cached value
  const hit = await cache.getOrLoad("k1", loader, 3000);
  assert.equal(calls, 1);
  assert.equal(hit.count, 1);

  // After TTL expires, loader runs again
  const refreshed = await cache.getOrLoad("k1", loader, 6001);
  assert.equal(calls, 2);
  assert.equal(refreshed.count, 2);
});

test("getClientIp prefers platform-verified Vercel/Cloudflare headers", () => {
  const vercelReq = new Request("https://example.com/api/chat", {
    headers: {
      "x-vercel-forwarded-for": "203.0.113.10, 10.0.0.1",
      "x-forwarded-for": "198.51.100.99",
    },
  });
  assert.equal(rateLimit.getClientIp(vercelReq), "203.0.113.10");

  const cfReq = new Request("https://example.com/api/chat", {
    headers: { "cf-connecting-ip": "198.51.100.7" },
  });
  assert.equal(rateLimit.getClientIp(cfReq), "198.51.100.7");
});

test("security helpers block SSRF, invalid Drive IDs, and oversized JSON bodies", async () => {
  assert.equal(rateLimit.isValidDriveId("13fT-6YnLSQIaIInL4S3tmF6qUYXFEy8s"), true);
  assert.equal(rateLimit.isValidDriveId("../etc/passwd"), false);
  assert.equal(rateLimit.isValidDriveId("a"), false);
  assert.equal(rateLimit.isValidDriveId("bad id with spaces"), false);

  assert.equal(
    rateLimit.isAllowedHttpsUrl("https://docs.google.com/spreadsheets/d/abc/export", [
      "docs.google.com",
    ]),
    true
  );
  assert.equal(
    rateLimit.isAllowedHttpsUrl("http://docs.google.com/spreadsheets/d/abc/export", [
      "docs.google.com",
    ]),
    false
  );
  assert.equal(
    rateLimit.isAllowedHttpsUrl("https://169.254.169.254/latest/meta-data", [
      "docs.google.com",
    ]),
    false
  );
  assert.equal(
    rateLimit.isAllowedHttpsUrl("https://evil.com/fake?docs.google.com", [
      "docs.google.com",
    ]),
    false
  );

  // Oversized body blocked even without Content-Length header
  const big = JSON.stringify({ message: "x".repeat(500) });
  const bigReq = new Request("https://example.com/api/chat", {
    method: "POST",
    body: big,
  });
  const tooBig = await rateLimit.readJsonBody(bigReq, 128);
  assert.equal(tooBig.ok, false);
  assert.equal(tooBig.status, 413);

  // Valid JSON body within cap succeeds
  const okReq = new Request("https://example.com/api/chat", {
    method: "POST",
    body: JSON.stringify({ message: "hello" }),
  });
  const parsed = await rateLimit.readJsonBody(okReq, 128);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.data.message, "hello");
});
