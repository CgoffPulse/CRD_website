import {
  createLogoOgImage,
  ogContentType,
  ogImageSize,
} from "@/lib/og/logo-og-image";

export const runtime = "nodejs";
export const alt = "RESIDE — Residential Real Estate";
export const size = ogImageSize;
export const contentType = ogContentType;

export default async function ResidentialOpenGraphImage() {
  return await createLogoOgImage({
    logoPath: "images/RESIDE_LOGO_COLOR.svg",
    alt: "RESIDE — Residential Real Estate",
    backgroundColor: "#134e4a",
    maxLogoHeight: 360,
  });
}
