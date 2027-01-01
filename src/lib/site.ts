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
  hero: "/media/doorman.webp",
  social: "/media/social.jpg",
};

export const episodePath = (slug: string) => `/episodes/${slug}/`;
export const postPath = (slug: string) => `/blog/${slug}/`;
export const coverPath = (id: string) => `/media/${id}.webp`;
export const youtubeShort = (id: string) =>
  `https://www.youtube.com/shorts/${id}`;
export const youtubeEmbed = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}`;
