import { profile } from "@/data/profile";
import { publications } from "@/data/publications";
import { researchProjects } from "@/data/research";
import { siteConfig } from "@/data/site";

export const dynamic = "force-static";

// Plain-text summary for language models and AI assistants (llms.txt convention), built from the same data as the page.
export function GET() {
  const links = profile.socialLinks
    .map((link) => `- [${link.label === "Scholar" ? "Google Scholar" : link.label}](${link.href.startsWith("/") ? siteConfig.url + link.href : link.href})`)
    .join("\n");

  const research = researchProjects
    .map((project) => {
      const urls = Object.entries(project.links ?? {})
        .map(([key, href]) => `[${key}](${href})`)
        .join(" · ");
      return `- **${project.acronym ?? project.title}** — ${project.title} (${project.year}). ${project.abstract}${urls ? ` ${urls}` : ""}`;
    })
    .join("\n");

  const pubs = publications
    .map((pub) => {
      const url = pub.links.arxiv ?? pub.links.paper ?? pub.links.project ?? pub.links.code;
      const title = url ? `[${pub.title}](${url})` : pub.title;
      return `- ${title}. ${pub.authors.join(", ")}. ${pub.statusOrVenue}, ${pub.year}.`;
    })
    .join("\n");

  const body = `# ${profile.name}

> ${profile.role}. ${profile.about[0]}${profile.availability ? ` ${profile.availability}.` : ""}

${profile.about.slice(1).join("\n\n")}

## Links

- [Website](${siteConfig.url}/)
${links}

## Research

${research}

## Publications

${pubs}
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
