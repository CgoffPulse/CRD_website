import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

/** Rasterize PNG/SVG from `public/` for use in `next/og` ImageResponse `<img />`. */
export async function prepareLogoForOg(
  relativeToPublic: string,
  maxHeight: number
): Promise<{ src: string; width: number; height: number }> {
  const absolute = join(process.cwd(), "public", relativeToPublic);
  const input = await readFile(absolute);
  const png = await sharp(input)
    .resize({ height: maxHeight, fit: "inside" })
    .png()
    .toBuffer();
  const meta = await sharp(png).metadata();
  const width = meta.width ?? maxHeight;
  const height = meta.height ?? maxHeight;
  return {
    src: `data:image/png;base64,${png.toString("base64")}`,
    width,
    height,
  };
}
