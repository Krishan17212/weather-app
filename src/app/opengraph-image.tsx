import { ImageResponse } from "next/og";

export const alt = "WeatherLens";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          color: "white",
          background: "linear-gradient(135deg, #0b1220 0%, #1d4ed8 100%)",
        }}
      >
        <div style={{ fontSize: 96, fontWeight: 700 }}>WeatherLens</div>
        <div style={{ fontSize: 40, marginTop: 20, opacity: 0.85 }}>
          Current weather, hourly and 5-day forecast for any city
        </div>
      </div>
    ),
    size,
  );
}
