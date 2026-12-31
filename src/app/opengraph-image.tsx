import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "VidyaPath — School Management & Student Discovery Platform";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #1E3A8A 0%, #172554 100%)",
          padding: "64px 72px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "#2563EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 800,
              color: "#FBBF24",
              border: "2px solid rgba(255,255,255,0.2)",
            }}
          >
            VP
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              VidyaPath
            </span>
            <span style={{ fontSize: "16px", color: "#BFDBFE" }}>
              Every Student Has a Journey.
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: "52px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.03em",
              maxWidth: "960px",
            }}
          >
            School Management &amp; Holistic Student Discovery Platform
          </div>
          <div style={{ fontSize: "24px", color: "#DBEAFE", maxWidth: "920px", lineHeight: 1.4 }}>
            Unifying daily school administration, bilingual English &amp; Kannada access,
            teacher mentorship, Pratibha Karanji tracking, and student development journeys.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#93C5FD",
          }}
        >
          <span>Proposed Institution: GHPS Attigatta • Hosadurga, Chitradurga, Karnataka</span>
          <span style={{ color: "#34D399", fontWeight: 700 }}>EN / ಕನ್ನಡ</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
