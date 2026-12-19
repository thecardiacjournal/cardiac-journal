import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#14070A",
          border: "8px solid #BE123C",
        }}
      >
        <svg
          width="132"
          height="120"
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
      </div>
    ),
    { ...size }
  );
}
