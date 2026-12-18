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
          backgroundColor: "#F2F2F2",
          padding: "72px 84px",
          borderTop: "16px solid #A30F2D",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              backgroundColor: "#A30F2D",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "36px",
              fontWeight: 700,
              fontFamily: "Georgia, serif",
            }}
          >
            C
          </div>
          <div
            style={{
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#A30F2D",
              fontFamily: "sans-serif",
            }}
          >
            Cardiology Education
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: "76px",
              fontWeight: 700,
              lineHeight: 1.1,
              color: "#1C1C1C",
              fontFamily: "Georgia, serif",
            }}
          >
            The Cardiac Journal
          </div>
          <div
            style={{
              marginTop: "24px",
              fontSize: "34px",
              color: "#4A4A4A",
              fontFamily: "sans-serif",
            }}
          >
            Your Learning Hub For Cardiology
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #D4D4D4",
            paddingTop: "28px",
            fontSize: "22px",
            color: "#4A4A4A",
            fontFamily: "sans-serif",
          }}
        >
          <span>Notes · Exam Prep · ECG &amp; Echo Libraries · AI Mock Tests · Animation Lab</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
