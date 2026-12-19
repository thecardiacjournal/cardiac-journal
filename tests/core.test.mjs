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
