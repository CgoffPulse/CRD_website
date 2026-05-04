import {
  createLogoOgImage,
  ogContentType,
  ogImageSize,
} from "@/lib/og/logo-og-image";

export const runtime = "nodejs";
export const alt = "CRD Real Estate & Development";
export const size = ogImageSize;
export const contentType = ogContentType;

export default async function OpenGraphImage() {
  return await createLogoOgImage({
    logoPath: "images/CRD_Logo.png",
    alt: "CRD Real Estate & Development",
    backgroundColor: "#ffffff",
  });
}
