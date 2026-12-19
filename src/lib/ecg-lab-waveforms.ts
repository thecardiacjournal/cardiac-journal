import type { EcgLabId } from "./ecg-lab-data";

function gaussian(x: number, mu: number, sigma: number, amp: number): number {
  const z = (x - mu) / sigma;
  return amp * Math.exp(-0.5 * z * z);
}

const AFIB_INTERVALS = [0.46, 0.72, 0.39, 0.64, 0.51, 0.78, 0.43, 0.59];
const AFIB_TOTAL_LEN = AFIB_INTERVALS.reduce((a, b) => a + b, 0);

// Mobitz I: 4:3 Wenckebach cycle (PR progressively lengthens, then 4th P drops)
const WENCKEBACH_BEATS = [
  { len: 0.9, prShift: 0.0, drop: false },
  { len: 0.86, prShift: 0.07, drop: false },
  { len: 0.84, prShift: 0.14, drop: false },
  { len: 0.92, prShift: 0.0, drop: true },
];
const WENCKEBACH_TOTAL = WENCKEBACH_BEATS.reduce((a, b) => a + b.len, 0);

export interface EcgSample {
  ecg: number;
  pleth: number;
  isRPeak: boolean;
}

/**
 * Real-time mathematical synthesizer for all 39 ECG Lab patterns.
 * Pure functions — zero allocations, safe to run at 60 fps in <canvas>.
 */
export function sampleEcgLabWaveform(
  id: EcgLabId,
  timeSec: number
): EcgSample {
  switch (id) {
    case "nsr": {
      const rr = 0.833; // 72 bpm
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.18, 0.028, 0.16) +
        gaussian(p, 0.315, 0.008, -0.14) +
        gaussian(p, 0.335, 0.011, 1.05) +
        gaussian(p, 0.36, 0.009, -0.26) +
        gaussian(p, 0.6, 0.055, 0.32);
      const pleth = gaussian(p, 0.52, 0.075, 0.8) + gaussian(p, 0.7, 0.055, 0.3);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.36 };
    }

    case "sinus-brady": {
      const rr = 1.3; // ~46 bpm
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.14, 0.022, 0.16) +
        gaussian(p, 0.235, 0.006, -0.12) +
        gaussian(p, 0.25, 0.008, 1.02) +
        gaussian(p, 0.268, 0.007, -0.22) +
        gaussian(p, 0.44, 0.04, 0.3);
      const pleth = gaussian(p, 0.39, 0.055, 0.78) + gaussian(p, 0.52, 0.04, 0.28);
      return { ecg, pleth, isRPeak: p > 0.24 && p < 0.27 };
    }

    case "sinus-tachy": {
      const rr = 0.47; // ~128 bpm
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.15, 0.036, 0.18) +
        gaussian(p, 0.31, 0.011, -0.12) +
        gaussian(p, 0.335, 0.016, 1.0) +
        gaussian(p, 0.365, 0.013, -0.24) +
        gaussian(p, 0.66, 0.075, 0.28);
      const pleth = gaussian(p, 0.55, 0.095, 0.68) + gaussian(p, 0.75, 0.06, 0.22);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.36 };
    }

    case "sinus-arrhythmia": {
      // Smooth respiratory modulation of R-R
      const mod = 0.88 + 0.18 * Math.sin(timeSec * 1.15);
      const phase = ((timeSec / 0.88 + 0.06 * Math.sin(timeSec * 1.15)) % 1 + 1) % 1;
      const ecg =
        gaussian(phase, 0.18, 0.028, 0.16) +
        gaussian(phase, 0.315, 0.008, -0.12) +
        gaussian(phase, 0.335, 0.011, 1.04) +
        gaussian(phase, 0.36, 0.009, -0.24) +
        gaussian(phase, 0.6, 0.055, 0.3);
      const pleth =
        (gaussian(phase, 0.52, 0.075, 0.78) + gaussian(phase, 0.7, 0.055, 0.28)) *
        (0.92 + 0.08 * mod);
      return { ecg, pleth, isRPeak: phase > 0.32 && phase < 0.36 };
    }

    case "lae": {
      // P mitrale: broad notched M-shaped P wave (> 120 ms)
      const rr = 0.833;
      const p = (timeSec % rr) / rr;
      const pMitrale =
        gaussian(p, 0.125, 0.026, 0.22) +
        gaussian(p, 0.195, 0.026, 0.25) -
        gaussian(p, 0.16, 0.012, 0.08);
      const ecg =
        pMitrale +
        gaussian(p, 0.325, 0.008, -0.12) +
        gaussian(p, 0.345, 0.011, 1.0) +
        gaussian(p, 0.37, 0.009, -0.22) +
        gaussian(p, 0.61, 0.055, 0.3);
      const pleth = gaussian(p, 0.53, 0.075, 0.76) + gaussian(p, 0.7, 0.05, 0.28);
      return { ecg, pleth, isRPeak: p > 0.33 && p < 0.37 };
    }

    case "rae": {
      // P pulmonale: tall narrow peaked tented P wave (> 2.5 mm)
      const rr = 0.7; // ~86 bpm
      const p = (timeSec % rr) / rr;
      const pPulmonale = gaussian(p, 0.17, 0.022, 0.44);
      const ecg =
        pPulmonale +
        gaussian(p, 0.315, 0.008, -0.12) +
        gaussian(p, 0.335, 0.011, 0.96) +
        gaussian(p, 0.36, 0.009, -0.24) +
        gaussian(p, 0.6, 0.055, 0.27);
      const pleth = gaussian(p, 0.53, 0.075, 0.72) + gaussian(p, 0.7, 0.05, 0.26);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.36 };
    }

    case "lvh": {
      // Lead V5/V6: Very tall R wave + downsloping ST depression + asymmetric T inversion (strain)
      const rr = 0.81;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.16, 0.028, 0.13) +
        gaussian(p, 0.295, 0.008, -0.09) +
        gaussian(p, 0.325, 0.016, 1.38) +
        gaussian(p, 0.355, 0.011, -0.08) +
        gaussian(p, 0.49, 0.08, -0.18) + // downsloping ST strain
        gaussian(p, 0.59, 0.045, -0.34); // asymmetric T inversion
      const pleth = gaussian(p, 0.52, 0.075, 0.8) + gaussian(p, 0.7, 0.055, 0.28);
      return { ecg, pleth, isRPeak: p > 0.31 && p < 0.35 };
    }

    case "rvh": {
      // Lead V1: Dominant tall R wave (R >> S) + RV strain ST depression & T inversion
      const rr = 0.715;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.17, 0.022, 0.24) +
        gaussian(p, 0.325, 0.015, 1.18) +
        gaussian(p, 0.36, 0.012, -0.22) +
        gaussian(p, 0.49, 0.07, -0.14) +
        gaussian(p, 0.59, 0.048, -0.3);
      const pleth = gaussian(p, 0.53, 0.075, 0.7) + gaussian(p, 0.71, 0.05, 0.24);
      return { ecg, pleth, isRPeak: p > 0.31 && p < 0.35 };
    }

    case "lbbb": {
      // Lead V6: Wide QRS with broad notched M-shaped R wave + discordant ST-T
      const rr = 0.857;
      const p = (timeSec % rr) / rr;
      const notchedR =
        gaussian(p, 0.305, 0.022, 0.86) +
        gaussian(p, 0.375, 0.024, 0.96) -
        gaussian(p, 0.34, 0.013, 0.22);
      const ecg =
        gaussian(p, 0.14, 0.028, 0.14) +
        notchedR +
        gaussian(p, 0.52, 0.07, -0.22) +
        gaussian(p, 0.62, 0.055, -0.34);
      const pleth = gaussian(p, 0.55, 0.08, 0.74) + gaussian(p, 0.73, 0.055, 0.26);
      return { ecg, pleth, isRPeak: p > 0.31 && p < 0.38 };
    }

    case "rbbb": {
      // Lead V1: Wide QRS with classic rsR' ("bunny ears") + secondary T inversion
      const rr = 0.81;
      const p = (timeSec % rr) / rr;
      const rsrPrime =
        gaussian(p, 0.29, 0.011, 0.42) + // initial r
        gaussian(p, 0.32, 0.012, -0.32) + // s
        gaussian(p, 0.375, 0.024, 1.08); // tall wide R'
      const ecg =
        gaussian(p, 0.15, 0.026, 0.12) +
        rsrPrime +
        gaussian(p, 0.51, 0.06, -0.18) +
        gaussian(p, 0.6, 0.048, -0.28);
      const pleth = gaussian(p, 0.54, 0.078, 0.76) + gaussian(p, 0.72, 0.05, 0.28);
      return { ecg, pleth, isRPeak: p > 0.35 && p < 0.4 };
    }

    case "incomplete-rbbb": {
      // Narrower rSR' (< 120 ms)
      const rr = 0.833;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.16, 0.026, 0.12) +
        gaussian(p, 0.305, 0.009, 0.36) +
        gaussian(p, 0.328, 0.009, -0.3) +
        gaussian(p, 0.355, 0.013, 0.88) +
        gaussian(p, 0.58, 0.05, -0.14);
      const pleth = gaussian(p, 0.52, 0.075, 0.78) + gaussian(p, 0.7, 0.055, 0.28);
      return { ecg, pleth, isRPeak: p > 0.34 && p < 0.37 };
    }

    case "trifascicular": {
      // Prolonged PR (> 200 ms) + RBBB rsR' morphology
      const rr = 1.11;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.1, 0.024, 0.16) + // early P (long PR)
        gaussian(p, 0.32, 0.01, 0.38) +
        gaussian(p, 0.345, 0.011, -0.28) +
        gaussian(p, 0.39, 0.02, 1.02) +
        gaussian(p, 0.55, 0.05, -0.22);
      const pleth = gaussian(p, 0.54, 0.065, 0.74) + gaussian(p, 0.68, 0.045, 0.26);
      return { ecg, pleth, isRPeak: p > 0.36 && p < 0.41 };
    }

    case "lafb": {
      // Lead II rS pattern: small initial r followed by deep dominant S wave
      const rr = 0.81;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.17, 0.026, 0.15) +
        gaussian(p, 0.315, 0.01, 0.28) + // small r
        gaussian(p, 0.345, 0.016, -0.92) + // deep dominant S
        gaussian(p, 0.6, 0.055, 0.28);
      const pleth = gaussian(p, 0.52, 0.075, 0.78) + gaussian(p, 0.7, 0.055, 0.28);
      return { ecg, pleth, isRPeak: p > 0.305 && p < 0.33 };
    }

    case "lpfb": {
      // Lead II qR pattern: small q followed by tall R wave
      const rr = 0.833;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.17, 0.026, 0.15) +
        gaussian(p, 0.305, 0.01, -0.24) + // small q
        gaussian(p, 0.335, 0.014, 1.08) + // tall R
        gaussian(p, 0.6, 0.055, 0.26);
      const pleth = gaussian(p, 0.52, 0.075, 0.76) + gaussian(p, 0.7, 0.055, 0.28);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.35 };
    }

    case "bifascicular": {
      // RBBB rsR' with normal PR
      const rr = 0.909;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.16, 0.025, 0.14) + // normal PR
        gaussian(p, 0.3, 0.01, 0.4) +
        gaussian(p, 0.328, 0.011, -0.3) +
        gaussian(p, 0.375, 0.022, 1.04) +
        gaussian(p, 0.54, 0.052, -0.24);
      const pleth = gaussian(p, 0.54, 0.07, 0.75) + gaussian(p, 0.71, 0.05, 0.26);
      return { ecg, pleth, isRPeak: p > 0.35 && p < 0.4 };
    }

    case "afib": {
      let rem = timeSec % AFIB_TOTAL_LEN;
      let curLen = AFIB_INTERVALS[0];
      for (const seg of AFIB_INTERVALS) {
        if (rem < seg) {
          curLen = seg;
          break;
        }
        rem -= seg;
      }
      const p = rem / curLen;
      const fib =
        0.048 * Math.sin(timeSec * 37) +
        0.036 * Math.sin(timeSec * 53 + 1.2) +
        0.025 * Math.cos(timeSec * 71);
      const ecg =
        fib +
        gaussian(p, 0.28, 0.014, -0.1) +
        gaussian(p, 0.31, 0.016, 0.98) +
        gaussian(p, 0.345, 0.015, -0.22) +
        gaussian(p, 0.58, 0.065, 0.24);
      const pleth = gaussian(p, 0.5, 0.085, 0.65) + gaussian(p, 0.69, 0.055, 0.22);
      return { ecg, pleth, isRPeak: p > 0.29 && p < 0.34 };
    }

    case "aflutter": {
      const rr = 0.6;
      const p = (timeSec % rr) / rr;
      const fCycle = (timeSec * 5) % 1;
      const sawtooth =
        fCycle < 0.75
          ? -0.17 + (fCycle / 0.75) * 0.3
          : 0.13 - ((fCycle - 0.75) / 0.25) * 0.3;
      const qrs =
        gaussian(p, 0.32, 0.011, -0.12) +
        gaussian(p, 0.34, 0.013, 0.96) +
        gaussian(p, 0.368, 0.012, -0.24);
      const pleth = gaussian(p, 0.54, 0.08, 0.72) + gaussian(p, 0.74, 0.05, 0.26);
      return { ecg: sawtooth + qrs, pleth, isRPeak: p > 0.325 && p < 0.36 };
    }

    case "pac": {
      // Every 3rd beat fires early with abnormal P' wave + incomplete pause
      const seq = 2.6;
      const t = timeSec % seq;
      const qrsAt = (mu: number, pShift: number, invP = false) =>
        gaussian(t, mu - pShift, 0.022, invP ? -0.18 : 0.15) +
        gaussian(t, mu - 0.016, 0.006, -0.12) +
        gaussian(t, mu, 0.01, 1.0) +
        gaussian(t, mu + 0.018, 0.008, -0.22) +
        gaussian(t, mu + 0.21, 0.045, 0.28);
      const ecg =
        qrsAt(0.32, 0.13) +
        qrsAt(1.12, 0.13) +
        qrsAt(1.66, 0.1, true) + // early PAC with inverted P'
        qrsAt(2.42, 0.13);
      const isR =
        Math.abs(t - 0.32) < 0.03 ||
        Math.abs(t - 1.12) < 0.03 ||
        Math.abs(t - 1.66) < 0.03 ||
        Math.abs(t - 2.42) < 0.03;
      const pleth =
        gaussian(t, 0.5, 0.06, 0.76) +
        gaussian(t, 1.3, 0.06, 0.76) +
        gaussian(t, 1.82, 0.055, 0.56) + // smaller stroke volume on early beat
        gaussian(t, 2.58, 0.06, 0.76);
      return { ecg, pleth, isRPeak: isR };
    }

    case "svt": {
      const rr = 0.33; // ~182 bpm
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.28, 0.018, -0.12) +
        gaussian(p, 0.32, 0.022, 1.02) +
        gaussian(p, 0.37, 0.018, -0.24) +
        gaussian(p, 0.7, 0.085, 0.24);
      const pleth = 0.16 + gaussian(p, 0.55, 0.13, 0.58);
      return { ecg, pleth, isRPeak: p > 0.3 && p < 0.35 };
    }

    case "wpw": {
      // Short PR + slurred Delta Wave upstroke merging into R wave
      const rr = 0.73;
      const p = (timeSec % rr) / rr;
      const delta =
        p > 0.215 && p < 0.315
          ? ((p - 0.215) / 0.1) * 0.52
          : 0;
      const ecg =
        gaussian(p, 0.175, 0.024, 0.16) +
        delta +
        gaussian(p, 0.325, 0.015, 0.98) +
        gaussian(p, 0.365, 0.014, -0.22) +
        gaussian(p, 0.6, 0.055, -0.16);
      const pleth = gaussian(p, 0.52, 0.075, 0.76) + gaussian(p, 0.7, 0.05, 0.28);
      return { ecg, pleth, isRPeak: p > 0.31 && p < 0.35 };
    }

    case "avb-1": {
      const rr = 0.88; // PR prolonged to > 240 ms
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.1, 0.028, 0.17) + // P wave pushed far left
        gaussian(p, 0.38, 0.008, -0.13) +
        gaussian(p, 0.4, 0.011, 1.02) +
        gaussian(p, 0.425, 0.009, -0.24) +
        gaussian(p, 0.67, 0.055, 0.3);
      const pleth = gaussian(p, 0.58, 0.075, 0.78) + gaussian(p, 0.75, 0.05, 0.28);
      return { ecg, pleth, isRPeak: p > 0.385 && p < 0.42 };
    }

    case "avb-2-m1": {
      // Wenckebach: progressive PR prolongation until 4th P drops QRS
      let rem = timeSec % WENCKEBACH_TOTAL;
      let beat = WENCKEBACH_BEATS[0];
      for (const b of WENCKEBACH_BEATS) {
        if (rem < b.len) {
          beat = b;
          break;
        }
        rem -= b.len;
      }
      const p = rem / beat.len;
      const pWave = gaussian(p, 0.14, 0.028, 0.18);
      if (beat.drop) {
        return { ecg: pWave, pleth: 0.02, isRPeak: false };
      }
      const qrsPos = 0.29 + beat.prShift;
      const ecg =
        pWave +
        gaussian(p, qrsPos - 0.018, 0.008, -0.12) +
        gaussian(p, qrsPos, 0.011, 1.0) +
        gaussian(p, qrsPos + 0.022, 0.009, -0.23) +
        gaussian(p, qrsPos + 0.23, 0.05, 0.28);
      const pleth = gaussian(p, qrsPos + 0.17, 0.07, 0.74);
      return { ecg, pleth, isRPeak: Math.abs(p - qrsPos) < 0.02 };
    }

    case "avb-2-m2": {
      // Fixed PR with every 3rd P wave suddenly non-conducted (3:2)
      const seq = 2.64;
      const t = timeSec % seq;
      const pOnly = (mu: number) => gaussian(t, mu, 0.024, 0.18);
      const beatAt = (mu: number) =>
        pOnly(mu - 0.14) +
        gaussian(t, mu - 0.018, 0.008, -0.12) +
        gaussian(t, mu, 0.015, 0.96) +
        gaussian(t, mu + 0.024, 0.012, -0.24) +
        gaussian(t, mu + 0.22, 0.048, 0.24);
      const ecg = beatAt(0.32) + beatAt(1.2) + pOnly(1.94);
      const isR = Math.abs(t - 0.32) < 0.03 || Math.abs(t - 1.2) < 0.03;
      const pleth =
        gaussian(t, 0.5, 0.065, 0.76) + gaussian(t, 1.38, 0.065, 0.76);
      return { ecg, pleth, isRPeak: isR };
    }

    case "avb-3": {
      // Complete AV dissociation: P waves at ~80 bpm independent of wide escape QRS at ~38 bpm
      const pPhase = (timeSec % 0.75) / 0.75;
      const qPhase = (timeSec % 1.58) / 1.58;
      const ecg =
        gaussian(pPhase, 0.18, 0.03, 0.2) +
        gaussian(qPhase, 0.25, 0.018, 0.96) +
        gaussian(qPhase, 0.285, 0.016, -0.36) +
        gaussian(qPhase, 0.42, 0.042, -0.26);
      const pleth = gaussian(qPhase, 0.39, 0.055, 0.78) + gaussian(qPhase, 0.51, 0.04, 0.24);
      return { ecg, pleth, isRPeak: qPhase > 0.23 && qPhase < 0.27 };
    }

    case "junctional": {
      // Slow regular narrow QRS (~48 bpm) with inverted retrograde P wave after QRS
      const rr = 1.25;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.285, 0.007, -0.1) +
        gaussian(p, 0.3, 0.009, 1.0) +
        gaussian(p, 0.318, 0.008, -0.22) +
        gaussian(p, 0.365, 0.018, -0.17) + // retrograde inverted P
        gaussian(p, 0.51, 0.045, 0.28);
      const pleth = gaussian(p, 0.44, 0.06, 0.74) + gaussian(p, 0.58, 0.045, 0.26);
      return { ecg, pleth, isRPeak: p > 0.285 && p < 0.315 };
    }

    case "pvc": {
      // Normal sinus beats interrupted by wide bizarre PVC + full compensatory pause
      const seq = 3.1;
      const t = timeSec % seq;
      const nsr = (mu: number) =>
        gaussian(t, mu - 0.13, 0.022, 0.15) +
        gaussian(t, mu - 0.016, 0.006, -0.12) +
        gaussian(t, mu, 0.01, 1.0) +
        gaussian(t, mu + 0.018, 0.008, -0.22) +
        gaussian(t, mu + 0.21, 0.045, 0.28);
      const pvc =
        gaussian(t, 1.62, 0.028, 1.15) +
        gaussian(t, 1.68, 0.024, -0.58) +
        gaussian(t, 1.84, 0.06, -0.44);
      const ecg = nsr(0.32) + nsr(1.12) + pvc + nsr(2.72);
      const isR =
        Math.abs(t - 0.32) < 0.03 ||
        Math.abs(t - 1.12) < 0.03 ||
        Math.abs(t - 1.62) < 0.04 ||
        Math.abs(t - 2.72) < 0.03;
      const pleth =
        gaussian(t, 0.5, 0.06, 0.78) +
        gaussian(t, 1.3, 0.06, 0.78) +
        gaussian(t, 1.78, 0.06, 0.35) + // poor perfusion on PVC
        gaussian(t, 2.9, 0.06, 0.78);
      return { ecg, pleth, isRPeak: isR };
    }

    case "vt": {
      const rr = 0.341;
      const p = (timeSec % rr) / rr;
      const ecg =
        0.86 * Math.sin(p * Math.PI * 2 - 0.2) +
        0.16 * Math.sin(p * Math.PI * 4);
      const pleth = 0.42 + 0.36 * Math.sin(p * Math.PI * 2 - 1.2);
      return { ecg, pleth, isRPeak: p > 0.22 && p < 0.3 };
    }

    case "torsades": {
      // Twisting undulating amplitude around baseline
      const env = 0.28 + 0.72 * Math.abs(Math.sin(timeSec * 1.9));
      const ecg = env * Math.sin(timeSec * 22 + 0.6 * Math.sin(timeSec * 3.8));
      const pleth = 0.18 + 0.14 * Math.sin(timeSec * 11);
      return { ecg, pleth, isRPeak: ecg > 0.85 };
    }

    case "vfib": {
      // Chaotic uncoordinated fibrillatory waves — no QRS
      const ecg =
        0.34 * Math.sin(timeSec * 19.3) +
        0.26 * Math.sin(timeSec * 29.7 + 1.4) +
        0.2 * Math.cos(timeSec * 41.1 + 0.7) +
        0.14 * Math.sin(timeSec * 57.3 + 2.1);
      const pleth = 0.04 * Math.sin(timeSec * 9.5) + 0.02 * Math.cos(timeSec * 17.2);
      return { ecg, pleth, isRPeak: false };
    }

    case "asystole": {
      // Near-flatline with minimal baseline drift
      const ecg = 0.012 * Math.sin(timeSec * 1.7) + 0.008 * Math.cos(timeSec * 3.1);
      const pleth = 0.005 * Math.sin(timeSec * 1.3);
      return { ecg, pleth, isRPeak: false };
    }

    case "stemi": {
      // Convex "tombstone" ST elevation + pathologic Q wave
      const rr = 0.7;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.16, 0.025, 0.15) +
        gaussian(p, 0.295, 0.012, -0.32) + // deep Q wave
        gaussian(p, 0.325, 0.015, 0.92) +
        gaussian(p, 0.44, 0.09, 0.56) + // convex ST elevation fused into T
        gaussian(p, 0.55, 0.055, 0.38);
      const pleth = gaussian(p, 0.53, 0.075, 0.68) + gaussian(p, 0.7, 0.05, 0.24);
      return { ecg, pleth, isRPeak: p > 0.31 && p < 0.35 };
    }

    case "nstemi": {
      // Horizontal ST depression + deep symmetric T-wave inversion
      const rr = 0.667;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.16, 0.025, 0.15) +
        gaussian(p, 0.31, 0.008, -0.1) +
        gaussian(p, 0.33, 0.012, 0.98) +
        gaussian(p, 0.355, 0.01, -0.14) +
        gaussian(p, 0.47, 0.065, -0.26) + // horizontal ST depression
        gaussian(p, 0.6, 0.045, -0.36); // symmetric inverted T
      const pleth = gaussian(p, 0.53, 0.075, 0.72) + gaussian(p, 0.7, 0.05, 0.24);
      return { ecg, pleth, isRPeak: p > 0.315 && p < 0.35 };
    }

    case "hyperkalemia": {
      // Flattened P, mildly prolonged PR, widening QRS, tall narrow tented T wave
      const rr = 0.93;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.11, 0.032, 0.05) + // flattened P
        gaussian(p, 0.34, 0.019, 0.9) + // widening QRS
        gaussian(p, 0.39, 0.016, -0.3) +
        gaussian(p, 0.58, 0.026, 0.96); // tall narrow peaked T
      const pleth = gaussian(p, 0.55, 0.07, 0.74) + gaussian(p, 0.72, 0.05, 0.26);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.37 };
    }

    case "hypokalemia": {
      // Slight ST depression, flat T, prominent U wave after T
      const rr = 0.857;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.16, 0.026, 0.16) +
        gaussian(p, 0.315, 0.008, -0.12) +
        gaussian(p, 0.335, 0.011, 1.0) +
        gaussian(p, 0.36, 0.009, -0.22) +
        gaussian(p, 0.45, 0.05, -0.12) + // ST sagging
        gaussian(p, 0.56, 0.04, 0.07) + // flattened T
        gaussian(p, 0.7, 0.042, 0.32); // prominent U wave
      const pleth = gaussian(p, 0.52, 0.075, 0.78) + gaussian(p, 0.7, 0.055, 0.28);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.36 };
    }

    case "brugada": {
      // Lead V1/V2 Type 1 coved ST elevation descending into negative T wave
      const rr = 0.833;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.17, 0.024, 0.14) +
        gaussian(p, 0.315, 0.013, 0.96) +
        gaussian(p, 0.36, 0.032, 0.54) + // high take-off coved ST
        gaussian(p, 0.43, 0.035, 0.22) + // descending cove
        gaussian(p, 0.53, 0.042, -0.34); // symmetric inverted T
      const pleth = gaussian(p, 0.52, 0.075, 0.78) + gaussian(p, 0.7, 0.05, 0.28);
      return { ecg, pleth, isRPeak: p > 0.3 && p < 0.34 };
    }

    case "pericarditis": {
      // PR segment depression + diffuse concave "smiling" ST elevation
      const rr = 0.625; // ~96 bpm
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.14, 0.024, 0.15) +
        gaussian(p, 0.23, 0.032, -0.1) + // PR depression
        gaussian(p, 0.315, 0.009, -0.08) +
        gaussian(p, 0.335, 0.012, 1.0) +
        gaussian(p, 0.36, 0.01, -0.12) +
        gaussian(p, 0.435, 0.06, 0.24) + // concave ST elevation
        gaussian(p, 0.6, 0.055, 0.46); // upright tall T
      const pleth = gaussian(p, 0.53, 0.075, 0.74) + gaussian(p, 0.71, 0.05, 0.26);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.355 };
    }

    case "wellens": {
      // Type A biphasic T wave (+ then deep −) in V2/V3 with isoelectric ST
      const rr = 0.857;
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.16, 0.026, 0.14) +
        gaussian(p, 0.315, 0.008, -0.09) +
        gaussian(p, 0.335, 0.011, 1.0) +
        gaussian(p, 0.36, 0.009, -0.2) +
        gaussian(p, 0.54, 0.034, 0.28) + // initial positive T
        gaussian(p, 0.635, 0.04, -0.44); // deep negative terminal T
      const pleth = gaussian(p, 0.52, 0.075, 0.76) + gaussian(p, 0.7, 0.055, 0.28);
      return { ecg, pleth, isRPeak: p > 0.32 && p < 0.355 };
    }

    case "long-qt": {
      // Markedly prolonged QT stretching past half the R-R interval
      const rr = 0.968; // ~62 bpm
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.12, 0.026, 0.15) +
        gaussian(p, 0.255, 0.008, -0.12) +
        gaussian(p, 0.275, 0.011, 1.02) +
        gaussian(p, 0.298, 0.009, -0.22) +
        gaussian(p, 0.74, 0.072, 0.34); // very late broad T wave
      const pleth = gaussian(p, 0.46, 0.07, 0.78) + gaussian(p, 0.62, 0.05, 0.28);
      return { ecg, pleth, isRPeak: p > 0.26 && p < 0.295 };
    }

    case "digoxin": {
      // Classic concave "Salvador Dali mustache" scooped ST depression + short QT
      const rr = 0.909; // ~66 bpm
      const p = (timeSec % rr) / rr;
      const ecg =
        gaussian(p, 0.15, 0.026, 0.15) +
        gaussian(p, 0.325, 0.008, -0.1) +
        gaussian(p, 0.345, 0.011, 1.02) +
        gaussian(p, 0.37, 0.01, -0.14) +
        gaussian(p, 0.465, 0.055, -0.32) + // concave scooped ST
        gaussian(p, 0.56, 0.04, 0.14); // short QT upright lip
      const pleth = gaussian(p, 0.52, 0.075, 0.78) + gaussian(p, 0.7, 0.055, 0.28);
      return { ecg, pleth, isRPeak: p > 0.33 && p < 0.365 };
    }
  }
}
