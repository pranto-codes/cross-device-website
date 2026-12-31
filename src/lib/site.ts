/** Name and outside links in one place. Add linkedin or facebook to `social` and the footer shows them. */
export const site = {
  name: "EDGORA",
  tagline: "Where beginnings gather",
  repositoryUrl: "https://github.com/pranto-codes",
  social: { github: "https://github.com/pranto-codes" } as {
    github: string;
    linkedin?: string;
    facebook?: string;
  },
};

export function pageHead(title: string, description: string) {
  const full = title === site.name ? `${site.name} | ${site.tagline}` : `${title} | ${site.name}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
