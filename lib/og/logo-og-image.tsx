import { ImageResponse } from "next/og";
import { prepareLogoForOg } from "./prepare-logo-for-og";

export const ogImageSize = {
  width: 1200,
  height: 630,
} as const;

export const ogContentType = "image/png";

export async function createLogoOgImage(options: {
  logoPath: string;
  alt: string;
  backgroundColor: string;
  maxLogoHeight?: number;
}) {
  const maxLogoHeight = options.maxLogoHeight ?? 340;
  const { src, width, height } = await prepareLogoForOg(
    options.logoPath,
    maxLogoHeight
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: options.backgroundColor,
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: next/og Satori only supports <img> for data-URL rasters */}
      <img alt={options.alt} height={height} src={src} width={width} />
    </div>,
    {
      ...ogImageSize,
    }
  );
}
