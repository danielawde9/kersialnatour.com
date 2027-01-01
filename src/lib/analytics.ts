import { episodeAds } from "./ads";

// Google's certified consent manager replaces this site's own banner once ads
// are on, so a visitor never sees two. See "Analytics and consent" in README.md.
export const ownConsentBanner = !episodeAds;
