const publisher = import.meta.env.KERSI_ADSENSE_PUBLISHER ?? "";
const episodeSlot = import.meta.env.KERSI_ADSENSE_EPISODE_SLOT ?? "";

export const publisherId = /^ca-pub-\d{16}$/.test(publisher)
  ? publisher
  : undefined;

export const episodeAds =
  !import.meta.env.DEV &&
  import.meta.env.KERSI_ADSENSE_ENABLED === "true" &&
  publisherId &&
  /^\d{1,20}$/.test(episodeSlot)
    ? { publisherId, slot: episodeSlot }
    : undefined;
