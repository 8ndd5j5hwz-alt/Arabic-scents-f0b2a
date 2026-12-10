import { Cormorant_Garamond, Manrope, Amiri, Noto_Naskh_Arabic } from "next/font/google";

// Brand guide §06: Latin display serif with wide tracking; Arabic Naskh.
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
export const manrope = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-manrope", display: "swap" });
export const amiri = Amiri({ subsets: ["arabic", "latin"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
export const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--font-naskh", display: "swap" });

export const fontVars = `${cormorant.variable} ${manrope.variable} ${amiri.variable} ${naskh.variable}`;
