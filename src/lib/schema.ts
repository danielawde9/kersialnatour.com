import { brand, channels, media, siteDescription, siteUrl } from "./site";

const absolute = (path: string) => new URL(path, siteUrl).href;
const organizationId = absolute("/#organization");
const websiteId = absolute("/#website");

export interface Crumb {
  label: string;
  href: string;
}

const siteNodes = [
  {
    "@type": "Organization",
    "@id": organizationId,
    name: brand,
    alternateName: "Kersi Al Natour",
    url: absolute("/"),
    logo: {
      "@type": "ImageObject",
      url: absolute(media.logo),
      width: 512,
      height: 512,
    },
    sameAs: channels.map(({ url }) => url),
  },
  {
    "@type": "WebSite",
    "@id": websiteId,
    url: absolute("/"),
    name: brand,
    alternateName: "Kersi Al Natour",
    description: siteDescription,
    inLanguage: "ar-LB",
    publisher: { "@id": organizationId },
  },
];

export const breadcrumbs = (path: string, crumbs: Crumb[]) => ({
  "@type": "BreadcrumbList",
  "@id": absolute(`${path}#breadcrumb`),
  itemListElement: crumbs.map(({ label, href }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: label,
    item: absolute(href),
  })),
});

interface Article {
  type: "Article" | "BlogPosting";
  path: string;
  headline: string;
  description: string;
  image: string;
  publishedAt: string;
  updatedAt?: string;
  videoId?: string;
}

export const article = (data: Article) => ({
  "@type": data.type,
  "@id": absolute(`${data.path}#article`),
  mainEntityOfPage: absolute(data.path),
  headline: data.headline,
  description: data.description,
  image: absolute(data.image),
  inLanguage: "ar-LB",
  datePublished: data.publishedAt,
  ...(data.updatedAt && { dateModified: data.updatedAt }),
  author: { "@id": organizationId },
  publisher: { "@id": organizationId },
  isPartOf: { "@id": websiteId },
  ...(data.videoId && { video: { "@id": data.videoId } }),
});

interface Video {
  path: string;
  name: string;
  description: string;
  thumbnail: string;
  uploadDate: string;
  seconds: number;
  embedUrl: string;
  transcript: string;
}

export const videoId = (path: string) => absolute(`${path}#video`);

export const video = (data: Video) => ({
  "@type": "VideoObject",
  "@id": videoId(data.path),
  name: data.name,
  description: data.description,
  inLanguage: "ar-LB",
  thumbnailUrl: absolute(data.thumbnail),
  uploadDate: data.uploadDate,
  duration: `PT${Math.floor(data.seconds / 60)}M${data.seconds % 60}S`,
  embedUrl: data.embedUrl,
  transcript: data.transcript,
  publisher: { "@id": organizationId },
});

export const graph = (nodes: object[]) =>
  JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [...siteNodes, ...nodes],
  }).replace(/</g, "\\u003c");
