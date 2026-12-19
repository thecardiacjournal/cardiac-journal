import { ImageResponse } from "next/og";

export const alt = "The Cardiac Journal — Your Learning Hub For Cardiology";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#14070A",
          padding: "72px 84px",
          borderTop: "14px solid #E11D48",
          borderBottom: "4px solid #4D1E29",
        }}
      >
        {/* Brand lockup matching Collection/svg.md */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "28px",
          }}
        >
          <svg
            width="92"
            height="84"
            viewBox="0 0 80 72"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M 40 62 C 40 62, 11 44, 11 26 C 11 16, 19 9, 28.5 9 C 34 9, 37.8 11.8, 40 15.8 C 42.2 11.8, 46 9, 51.5 9 C 61 9, 69 16, 69 26 C 69 44, 40 62, 40 62 Z"
              fill="none"
              stroke="#E11D48"
              strokeWidth="5.8"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <polyline
              points="6,36 24,36 29,28 35,44 41,19 47,50 52,36 74,36"
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="4.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{
              width: "2px",
              height: "58px",
              backgroundColor: "rgba(248, 250, 252, 0.24)",
            }}
          />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "18px",
                fontWeight: 700,
                letterSpacing: "0.35em",
                color: "#FB7185",
                fontFamily: "sans-serif",
              }}
            >
              THE
            </span>
            <span
              style={{
                fontSize: "48px",
                fontWeight: 700,
                lineHeight: 1.02,
                color: "#F8FAFC",
                fontFamily: "Georgia, serif",
              }}
            >
              CARDIAC
            </span>
            <span
              style={{
                fontSize: "19px",
                fontWeight: 700,
                letterSpacing: "0.42em",
                color: "#CBD5E1",
                fontFamily: "sans-serif",
              }}
            >
              JOURNAL
            </span>
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: "52px",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#FFF1F2",
              fontFamily: "Georgia, serif",
            }}
          >
            Your Learning Hub For Cardiology
          </div>
          <div
            style={{
              marginTop: "18px",
              fontSize: "26px",
              color: "#E2B9BF",
              fontFamily: "sans-serif",
            }}
          >
            Structured notes, exam archives, ECG &amp; Echo cases, and practice tests.
          </div>
        </div>

        {/* Footer bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #4D1E29",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#FECDD3",
            fontFamily: "sans-serif",
          }}
        >
          <span>Notes · Exam Prep · ECG Library · Echo Library · Mock Tests</span>
          <span style={{ color: "#FB7185", fontWeight: 600 }}>Free Education</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
