import type { EchoDiagramId } from "@/content/echo";

export function EchoDiagramSvg({
  diagramId,
  title,
}: {
  diagramId: EchoDiagramId;
  title: string;
}) {
  return (
    <svg
      viewBox="0 0 640 420"
      className="h-auto w-full border border-border bg-surface"
      role="img"
      aria-label={`Echocardiography anatomical schematic for ${title}`}
    >
      {/* Subtle sector background */}
      <rect width="640" height="420" fill="var(--color-surface)" />
      <path
        d="M 320 26 L 60 390 L 580 390 Z"
        fill="var(--color-background)"
        stroke="var(--color-border)"
        strokeWidth="1.5"
      />
      <rect x="308" y="16" width="24" height="12" fill="var(--color-text-primary)" />
      <text
        x="342"
        y="26"
        fontSize="11"
        fontWeight="600"
        fill="var(--color-text-secondary)"
        fontFamily="Inter, system-ui, sans-serif"
      >
        Transducer
      </text>

      {diagramId === "plax" && (
        <g stroke="var(--color-text-primary)" strokeWidth="2.2" fill="var(--color-surface)">
          {/* RVOT */}
          <path d="M 190 120 Q 310 95 430 140 L 405 182 Q 300 148 175 168 Z" />
          {/* LV cavity */}
          <path d="M 155 190 Q 255 165 340 198 L 352 290 Q 255 318 148 278 Z" />
          {/* Left Atrium */}
          <path d="M 358 232 Q 445 215 485 268 Q 470 330 375 322 Z" />
          {/* Aortic root */}
          <path d="M 340 198 L 468 158 L 485 206 L 358 232 Z" />
          {/* Mitral valve highlight */}
          <line x1="344" y1="205" x2="365" y2="275" stroke="var(--color-primary)" strokeWidth="3" />
          {/* Aortic valve highlight */}
          <line x1="378" y1="190" x2="386" y2="224" stroke="var(--color-primary)" strokeWidth="3" />
          {/* Descending aorta */}
          <circle cx="430" cy="348" r="22" fill="var(--color-surface)" stroke="var(--color-text-primary)" strokeWidth="2" />

          <g fill="var(--color-text-primary)" stroke="none" fontSize="13" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">
            <text x="275" y="142">RVOT</text>
            <text x="235" y="248">LV</text>
            <text x="408" y="280">LA</text>
            <text x="415" y="196">Ao</text>
            <text x="460" y="352" fontSize="11" fill="var(--color-text-secondary)">Desc. Ao</text>
            <text x="255" y="182" fontSize="11" fill="var(--color-primary)">IVS</text>
          </g>
        </g>
      )}

      {diagramId === "a4c" && (
        <g stroke="var(--color-text-primary)" strokeWidth="2.2" fill="var(--color-surface)">
          {/* LV */}
          <path d="M 326 95 Q 405 130 412 240 L 326 240 Z" />
          {/* RV */}
          <path d="M 314 110 Q 235 142 228 240 L 314 240 Z" />
          {/* LA */}
          <path d="M 326 250 L 414 250 Q 418 336 326 340 Z" />
          {/* RA */}
          <path d="M 314 250 L 226 250 Q 222 336 314 340 Z" />
          {/* Mitral valve */}
          <line x1="330" y1="245" x2="408" y2="245" stroke="var(--color-primary)" strokeWidth="4" />
          {/* Tricuspid valve slight apical offset */}
          <line x1="232" y1="238" x2="310" y2="238" stroke="var(--color-primary)" strokeWidth="4" />
          {/* Septum line */}
          <line x1="320" y1="95" x2="320" y2="340" stroke="var(--color-text-primary)" strokeWidth="5" />

          <g fill="var(--color-text-primary)" stroke="none" fontSize="14" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">
            <text x="355" y="195">LV</text>
            <text x="258" y="195">RV</text>
            <text x="355" y="302">LA</text>
            <text x="258" y="302">RA</text>
            <text x="424" y="249" fontSize="11" fill="var(--color-primary)">Mitral</text>
            <text x="166" y="242" fontSize="11" fill="var(--color-primary)">Tricuspid</text>
          </g>
        </g>
      )}

      {diagramId === "psax" && (
        <g stroke="var(--color-text-primary)" strokeWidth="2.2" fill="var(--color-surface)">
          {/* RV crescent */}
          <path d="M 190 190 Q 210 110 340 120 Q 275 160 250 230 Q 215 225 190 190 Z" />
          {/* Circular LV outer */}
          <circle cx="345" cy="240" r="102" fill="var(--color-surface)" />
          {/* LV inner */}
          <circle cx="345" cy="240" r="76" fill="var(--color-primary-tint)" />
          {/* Fish-mouth mitral orifice */}
          <ellipse cx="345" cy="240" rx="46" ry="22" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="3.2" />

          <g fill="var(--color-text-primary)" stroke="none" fontSize="13" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">
            <text x="236" y="160">RV</text>
            <text x="326" y="245" fill="var(--color-primary)">MVA</text>
            <text x="315" y="186" fontSize="11">Anterior leaflet</text>
            <text x="312" y="294" fontSize="11">Posterior leaflet</text>
          </g>
        </g>
      )}

      {diagramId === "mmode" && (
        <g>
          <rect x="112" y="92" width="416" height="260" fill="var(--color-surface)" stroke="var(--color-text-primary)" strokeWidth="1.5" />
          {/* IVS motion */}
          <path d="M 116 155 Q 160 185 204 155 T 292 155 T 380 155 T 468 155 L 524 166" fill="none" stroke="var(--color-text-primary)" strokeWidth="3.5" />
          {/* Posterior wall motion */}
          <path d="M 116 280 Q 160 245 204 280 T 292 280 T 380 280 T 468 280 L 524 270" fill="none" stroke="var(--color-text-primary)" strokeWidth="3.5" />
          {/* Measurement calipers */}
          <line x1="204" y1="158" x2="204" y2="277" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="5 4" />
          <line x1="248" y1="170" x2="248" y2="262" stroke="var(--color-info)" strokeWidth="2" strokeDasharray="5 4" />
          {/* Simultaneous ECG strip */}
          <path d="M 116 332 L 185 332 L 194 310 L 204 338 L 214 332 L 274 332 L 284 310 L 292 338 L 302 332 L 362 332 L 372 310 L 380 338 L 390 332 L 450 332 L 460 310 L 468 338 L 524 332" fill="none" stroke="var(--color-primary)" strokeWidth="1.8" />
          <g fontSize="11" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">
            <text x="128" y="138" fill="var(--color-text-primary)">IVS</text>
            <text x="128" y="302" fill="var(--color-text-primary)">LVPW</text>
            <text x="174" y="220" fill="var(--color-primary)">LVIDd</text>
            <text x="256" y="220" fill="var(--color-info)">LVIDs</text>
          </g>
        </g>
      )}

      {diagramId === "subcostal-ivc" && (
        <g stroke="var(--color-text-primary)" strokeWidth="2.2" fill="var(--color-surface)">
          {/* Liver acoustic window */}
          <path d="M 150 95 L 480 95 Q 465 180 320 185 Q 180 180 150 95 Z" fill="var(--color-echo-liver)" stroke="var(--color-echo-liver-stroke)" />
          {/* IVC lumen */}
          <path d="M 140 218 L 370 206 L 370 278 L 140 264 Z" fill="var(--color-surface)" />
          {/* Right atrium */}
          <circle cx="425" cy="242" r="56" fill="var(--color-surface)" />
          {/* Hepatic vein */}
          <path d="M 278 148 L 292 214 L 316 212 L 302 148 Z" fill="var(--color-surface)" />
          {/* Measurement arrow */}
          <line x1="340" y1="208" x2="340" y2="276" stroke="var(--color-primary)" strokeWidth="2.5" />
          <g fill="var(--color-text-primary)" stroke="none" fontSize="13" fontWeight="600" fontFamily="Inter, system-ui, sans-serif">
            <text x="215" y="132" fill="var(--color-text-secondary)">Liver window</text>
            <text x="180" y="246">IVC</text>
            <text x="414" y="246">RA</text>
            <text x="255" y="178" fontSize="11">Hepatic v.</text>
            <text x="315" y="302" fontSize="11" fill="var(--color-primary)">Measure 1–2 cm from RA</text>
          </g>
        </g>
      )}

      {diagramId === "cw-doppler-as" && (
        <g>
          <rect x="96" y="88" width="448" height="270" fill="var(--color-surface)" stroke="var(--color-text-primary)" strokeWidth="1.5" />
          {/* Zero baseline */}
          <line x1="96" y1="145" x2="544" y2="145" stroke="var(--color-text-primary)" strokeWidth="2" />
          {/* Velocity gridlines */}
          {[200, 255, 310].map((y, idx) => (
            <g key={y}>
              <line x1="96" y1={y} x2="544" y2={y} stroke="var(--color-border)" strokeDasharray="4 4" />
              <text x="104" y={y - 4} fontSize="10" fill="var(--color-text-secondary)" fontFamily="Inter, system-ui, sans-serif">
                -{idx * 1.5 + 1.5} m/s
              </text>
            </g>
          ))}
          {/* Parabolic stenotic envelopes */}
          <path d="M 165 145 Q 225 385 285 145 Z" fill="var(--color-primary-tint)" stroke="var(--color-primary)" strokeWidth="2.8" />
          <path d="M 325 145 Q 385 385 445 145 Z" fill="var(--color-primary-tint)" stroke="var(--color-primary)" strokeWidth="2.8" />
          <g fontSize="11" fontWeight="600" fill="var(--color-primary)" fontFamily="Inter, system-ui, sans-serif">
            <text x="190" y="330">Vmax 4.3 m/s</text>
            <text x="350" y="330">ΔP = 4V² = 74 mmHg</text>
          </g>
          <text x="104" y="136" fontSize="10" fill="var(--color-text-secondary)" fontFamily="Inter, system-ui, sans-serif">
            0 m/s baseline (flow away from apical probe)
          </text>
        </g>
      )}
    </svg>
  );
}
