import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: 180, height: 180, display: "flex", background: "#145f73" }}>
        <svg viewBox="0 0 100 100" width="180" height="180">
          <path d="M25 51 L43 70 L66 40" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="75" cy="29" r="9.5" fill="#f0a24a" />
        </svg>
      </div>
    ),
    size,
  );
}
