/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly KERSI_ADSENSE_ENABLED?: string;
  readonly KERSI_ADSENSE_PUBLISHER?: string;
  readonly KERSI_ADSENSE_EPISODE_SLOT?: string;
}

interface Window {
  dataLayer?: unknown[];
  [disable: `ga-disable-${string}`]: boolean | undefined;
}
