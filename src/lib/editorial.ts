/**
 * Editorial use of the real catalogue photography (dark, cinematic shots supplied by the houses).
 * Used for the hero, collection cards and story panels in the look of the approved mockup.
 */
export const DARK_SHOTS = new Set([
  "/assets/products/021/021_01.jpg", "/assets/products/021/021_02.jpg", "/assets/products/024/024_01.jpg",
  "/assets/products/025/025_01.jpg", "/assets/products/037/037_03.jpg", "/assets/products/056/056_02.jpg",
  "/assets/products/057/057_02.jpg", "/assets/products/058/058_02.jpg", "/assets/products/062/062_02.jpg",
  "/assets/products/066/066_02.jpg", "/assets/products/067/067_02.jpg", "/assets/products/068/068_02.jpg",
  "/assets/products/069/069_02.jpg", "/assets/products/071/071_02.jpg", "/assets/products/072/072_02.jpg",
]);

export const HERO_SHOTS = ["062", "068", "067", "037"] as const;
export const HERO_FILES: Record<string, string> = {
  "062": "/assets/products/062/062_02.jpg",
  "068": "/assets/products/068/068_02.jpg",
  "067": "/assets/products/067/067_02.jpg",
  "037": "/assets/products/037/037_03.jpg",
};

/** Collection cover by theme (real product photography whose notes match the collection). */
export const COLLECTION_COVER: Record<string, string> = {
  oud: "/assets/scenes/col-oud.webp",
  amber: "/assets/scenes/col-amber.webp",
  musk: "/assets/scenes/col-musk.webp",
  special: "/assets/scenes/col-special.webp",
};

export const STORY_SHOT = "/assets/products/057/057_02.jpg";
export const OUD_SHOT = "/assets/products/069/069_02.jpg";

/** Catalogue number from a product slug such as "assaf-wild-colt-001". */
export const numOf = (slug: string) => slug.match(/(\d{3})$/)?.[1] ?? "";

/** Scenes cut from the approved design mockup supplied by the client (data/brand/reference-mockup.jpg). */
export const MOCKUP = {
  hero: "/assets/scenes/hero-wide.webp",
  oudBanner: "/assets/mockup/oud-banner.jpg",
  aboutArches: "/assets/scenes/heritage.webp",
  heritageIncense: "/assets/scenes/sec-censer.webp",
  heritageArch: "/assets/scenes/heritage.webp",
  collections: {
    oud: "/assets/scenes/col-oud.webp",
    amber: "/assets/scenes/col-amber.webp",
    musk: "/assets/scenes/col-musk.webp",
    special: "/assets/scenes/col-special.webp",
  } as Record<string, string>,
};
