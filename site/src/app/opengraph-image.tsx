import { ImageResponse } from "next/og";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";
export const alt = "Abyss Agent — See what's below the surface.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  const imagePath = path.join(process.cwd(), "public", "abyss-mascot-hires.jpg");
  const imageBase64 = `data:image/jpeg;base64,${fs.readFileSync(imagePath).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #04091c 0%, #0a142e 100%)",
          padding: "90px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 650 }}>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 4,
              color: "#0cf7f7",
              textTransform: "uppercase",
              marginBottom: 28,
            }}
          >
            Risk intelligence for pump.fun
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 80,
              fontWeight: 700,
              color: "#effdfa",
              lineHeight: 1.05,
            }}
          >
            Abyss Agent
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 32,
              color: "#5eb8e8",
              marginTop: 24,
            }}
          >
            See what&apos;s below the surface.
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the browser */}
        <img
          alt=""
          src={imageBase64}
          width={420}
          height={420}
          style={{
            borderRadius: "50%",
            border: "2px solid #1e3a6e",
            objectFit: "cover",
          }}
        />
      </div>
    ),
    { ...size }
  );
}
