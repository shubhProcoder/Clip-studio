/**
 * fonts.ts — Preload weights 400..800 for crisp weight hierarchy ("Now" 400 vs "watch this" 500)
 */
import { loadFont as loadIBMPlexSans } from "@remotion/google-fonts/IBMPlexSans";
import { loadFont as loadIBMPlexMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as loadPlusJakarta } from "@remotion/google-fonts/PlusJakartaSans";

const sansInfo = loadIBMPlexSans("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const monoInfo = loadIBMPlexMono("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

const displayInfo = loadPlusJakarta("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const FONTS = {
  sans: sansInfo.fontFamily,
  mono: monoInfo.fontFamily,
  display: displayInfo.fontFamily,
} as const;

export async function waitAllFonts(): Promise<void> {
  await Promise.all([
    sansInfo.waitUntilDone(),
    monoInfo.waitUntilDone(),
    displayInfo.waitUntilDone(),
  ]);
}
