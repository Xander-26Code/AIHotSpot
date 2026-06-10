/**
 * GitHub Trending data source — scrapes the public trending page
 * No API key required
 *
 * Endpoints:
 *   https://github.com/trending
 */

import type { DataSource, HotTopicInput } from "./types";

const GITHUB_TRENDING = "https://github.com/trending";

function calculateGitHubHeat(stars: number, forks: number, starsToday: number): number {
  const raw = Math.log(starsToday * 3 + forks * 2 + stars * 0.5 + 1) * 15;
  return Math.min(100, Math.round(raw));
}

function categorizeRepo(title: string, language: string | null): string {
  const t = `${title} ${language || ""}`.toLowerCase();
  if (t.includes("llm") || t.includes("gpt") || t.includes("ai") || t.includes("model")) return "tech";
  if (t.includes("blockchain") || t.includes("crypto")) return "business";
  return "tech";
}

/**
 * Extract repo path from a GitHub trending HTML block.
 *
 * GitHub trending page structure:
 *   <h2 class="h3 lh-condensed">
 *     <a href="/owner/repo">owner / <span>repo</span></a>
 *   </h2>
 *
 * We use the h2 > a pattern which is unique to repo links,
 * filtering out login redirects and other non-repo links.
 */
function extractRepoPath(block: string): string | null {
  // Match: href="/owner/repo" inside an h2 tag (repo title area)
  // The h2 pattern avoids matching login/navigation links
  const h2Match = block.match(/<h2[^>]*>[\s\S]*?<a\s+href="\/([^"]+\/[^"]+)"[\s\S]*?<\/h2>/i);
  if (h2Match) {
    const path = h2Match[1].trim();
    // Validate it looks like owner/repo (not login?..., settings/..., etc.)
    if (/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(path)) {
      return path;
    }
  }

  // Fallback: try any href="/owner/repo" pattern, but filter aggressively
  const allHrefs = block.matchAll(/href="\/([^"]+)"/g);
  for (const match of allHrefs) {
    const path = match[1].trim();
    // Only accept clean owner/repo paths (no query params, dots, etc.)
    if (/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(path)) {
      return path;
    }
  }

  return null;
}

export const githubSource: DataSource = {
  platform: "github",
  name: "GitHub Trending",

  async fetchTopics() {
    try {
      const res = await fetch(GITHUB_TRENDING, {
        headers: {
          "User-Agent": "AIHotSpot/1.0",
          Accept: "text/html",
        },
      });

      if (!res.ok) {
        console.warn(`GitHub Trending returned ${res.status}`);
        return [];
      }

      const html = await res.text();

      // Look for repo article blocks — GitHub uses <article class="Box-row"> for each repo
      const articleBlocks = html.split(/<article\s+class="[^"]*Box-row[^"]*"/g).slice(1);

      // If article tag splitting doesn't work, fall back to Box-row splitting
      const blocks = articleBlocks.length > 0
        ? articleBlocks
        : html.split(/class="[^"]*Box-row[^"]*"/g).slice(1);

      if (blocks.length === 0) {
        console.warn("GitHub trending: could not parse repos");
        return [];
      }

      const results: HotTopicInput[] = [];

      for (const block of blocks) {
        const repoPath = extractRepoPath(block);
        if (!repoPath) continue;

        // Extract description — look for <p> with repo description
        const descMatch = block.match(/<p\s+class="[^"]*col-9[^"]*"[^>]*>([^<]*)</i);
        const description = descMatch ? descMatch[1].trim() : "";

        // Extract language
        const langMatch = block.match(/itemprop="programmingLanguage"[^>]*>([^<]*)</i);
        const language = langMatch ? langMatch[1].trim() : null;

        // Extract stars today
        const starsTodayMatch = block.match(/([\d,]+)\s+stars\s+today/i);
        const starsToday = starsTodayMatch
          ? parseInt(starsTodayMatch[1].replace(/,/g, ""))
          : 0;

        // Extract total stars
        const starsMatch = block.match(/([\d,]+)\s+stars/i);
        const totalStars = starsMatch
          ? parseInt(starsMatch[1].replace(/,/g, ""))
          : 0;

        // Extract forks
        const forksMatch = block.match(/([\d,]+)\s+forks/i);
        const forks = forksMatch
          ? parseInt(forksMatch[1].replace(/,/g, ""))
          : 0;

        if (!repoPath) continue;

        const heat = calculateGitHubHeat(totalStars, forks, starsToday);

        results.push({
          title: repoPath,
          summary: description || `GitHub Trending · ⭐ ${starsToday} stars today · ${language || "N/A"}`,
          platform: "github",
          url: `https://github.com/${repoPath}`,
          heatScore: heat,
          category: categorizeRepo(repoPath, language),
          metadata: {
            language,
            starsToday,
            totalStars,
            forks,
          },
        });
      }

      return results.slice(0, 15);
    } catch (error) {
      console.warn("GitHub Trending fetch failed:", error);
      return [];
    }
  },
};
