import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f1d33",
          borderRadius: 16,
          color: "#eef2f9",
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: "-0.06em",
        }}
      >
        CB
      </div>
    ),
    size,
  );
}
