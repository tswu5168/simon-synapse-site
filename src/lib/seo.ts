import { SITE } from "../config/site";

/**
 * Cloudflare Pages 把 /about 308 轉到 /about/（輸出是 about/index.html），
 * 所以對外宣告的正式網址一律用結尾斜線版本，避免 Search Console「頁面會重新導向」。
 * 有副檔名的路徑（/rss.xml、/images/x.png）維持原樣。
 */
export const withTrailingSlash = (path: string): string => {
  const [base, rest = ""] = path.split(/(?=[?#])/);
  if (base.endsWith("/") || /\.[a-z0-9]+$/i.test(base)) return path;
  return `${base}/${rest}`;
};

export const absoluteUrl = (path: string): string =>
  new URL(withTrailingSlash(path), SITE.origin).toString();

export function profileJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `關於 ${SITE.author}`,
    url: absoluteUrl("/about"),
    mainEntity: {
      "@type": "Person",
      name: SITE.author,
      alternateName: SITE.name,
      url: absoluteUrl("/about"),
      sameAs: [SITE.githubUrl],
    },
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  pathname: string;
  publishedAt: Date;
  updatedAt: Date;
  image: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    url: absoluteUrl(input.pathname),
    image: absoluteUrl(input.image),
    datePublished: input.publishedAt.toISOString(),
    dateModified: input.updatedAt.toISOString(),
    inLanguage: SITE.locale,
    author: {
      "@type": "Person",
      name: SITE.author,
      url: absoluteUrl("/about"),
    },
  };
}

export function creativeWorkJsonLd(input: {
  title: string;
  description: string;
  pathname: string;
  publishedAt: Date;
  updatedAt: Date;
  image: string;
  projectUrl: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: input.title,
    description: input.description,
    url: absoluteUrl(input.pathname),
    image: absoluteUrl(input.image),
    datePublished: input.publishedAt.toISOString(),
    dateModified: input.updatedAt.toISOString(),
    inLanguage: SITE.locale,
    author: {
      "@type": "Person",
      name: SITE.author,
      url: absoluteUrl("/about"),
    },
    sameAs: input.projectUrl,
  };
}
