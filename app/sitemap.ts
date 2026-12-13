import type { MetadataRoute } from "next";
import { STATES } from "../data/statesData";
import { SITE_URL } from "../utils/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const core = ["", "/privacy-policy", "/terms-of-use", "/disclaimer", "/contact"].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? ("weekly" as const) : ("yearly" as const),
    priority: path === "" ? 1 : 0.3,
  }));

  const states = STATES.map((s) => ({
    url: `${SITE_URL}/solar-calculator/${s.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  return [...core, ...states];
}
