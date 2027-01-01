export const siteUrl = "https://kersialnatour.com";
export const brand = "كرسي الناطور";
export const siteDescription =
  "قصص قصيرة من الخيال باللهجة اللبنانية، بعالم ثلاثي الأبعاد تدور حكاياته في بناية قديمة ببيروت.";

export const channels = [
  { name: "YouTube", url: "https://www.youtube.com/@kersi.alnatour" },
  { name: "Instagram", url: "https://www.instagram.com/kersi.alnatour/" },
  { name: "TikTok", url: "https://www.tiktok.com/@kersi.alnatour" },
] as const;

export const media = {
  profile: "/media/profile.webp",
  hero: "/media/doorman-850.webp",
  heroSizes: [480, 850, 1080].map(
    (width) => `/media/doorman-${width}.webp ${width}w`,
  ),
  social: "/media/social.jpg",
  logo: "/media/logo.png",
  icon: "/media/icon.png",
  appleIcon: "/media/apple-touch-icon.png",
};

export const episodePath = (slug: string) => `/episodes/${slug}/`;
export const postPath = (slug: string) => `/blog/${slug}/`;
export const topicPath = (id: string) => `/topics/${id}/`;
export const sharePath = (slug: string) => `/media/og/${slug}.jpg`;
export const coverPath = (id: string) => `/media/${id}.webp`;
export const youtubeShort = (id: string) =>
  `https://www.youtube.com/shorts/${id}`;
export const youtubeEmbed = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}`;
