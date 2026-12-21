import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

import { CopyBibtexButton } from "@/components/copy-bibtex-button";
import type { ResearchMedia, ResearchMetric } from "@/data/research";

export type ResearchAction = {
  href: string;
  label: string;
  // When set, the action copies this BibTeX entry instead of linking.
  bibtex?: string;
};

export type ResearchEntryData = {
  slug: string;
  acronym?: string;
  year: number;
  venue: string;
  title: string;
  authors: readonly string[];
  summary: string;
  actions: ResearchAction[];
  metric?: ResearchMetric;
  media?: ResearchMedia;
  caption?: string;
};

function renderAuthors(authors: readonly string[]) {
  return authors.reduce<ReactNode[]>((acc, author, index) => {
    acc.push(
      author === "Christian Bianchi" ? (
        <strong key={author} className="author-self">
          {author}
        </strong>
      ) : (
        <span key={author}>{author}</span>
      ),
    );
    if (index < authors.length - 1) acc.push(<span key={`sep-${index}`}>, </span>);
    return acc;
  }, []);
}

function Metric({ metric }: { metric: ResearchMetric }) {
  return (
    <div className="metric">
      <p className="metric-values" aria-label={`From ${metric.before} to ${metric.after}`}>
        <span className="metric-before">{metric.before}</span>
        <span className="metric-arrow" aria-hidden="true">
          →
        </span>
        <span className="metric-after">{metric.after}</span>
      </p>
      <p className="metric-label">{metric.label}</p>
    </div>
  );
}

function Actions({ actions }: { actions: ResearchAction[] }) {
  if (actions.length === 0) return null;
  return (
    <div className="entry-actions">
      {actions.map((action) =>
        action.bibtex ? (
          <CopyBibtexButton key="bibtex" bibtex={action.bibtex} />
        ) : (
          <a
            key={action.label}
            href={action.href}
            className="entry-action"
            target={action.href.startsWith("http") ? "_blank" : undefined}
            rel={action.href.startsWith("http") ? "noreferrer" : undefined}
          >
            {action.label}
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        ),
      )}
    </div>
  );
}

export function ResearchEntry({
  entry,
  index,
  variant = "featured",
}: {
  entry: ResearchEntryData;
  index: number;
  variant?: "featured" | "compact";
}) {
  const figureNumber = index + 1;
  // Titles link to the project page if there is one, else the paper, else the code.
  const titleHref = ["Project page", "arXiv", "Paper", "Code"]
    .map((label) => entry.actions.find((action) => action.label === label)?.href)
    .find(Boolean);

  return (
    <article className={`entry entry-${variant}`} id={entry.slug}>
      <div className="entry-meta">
        <span className="entry-index">{String(figureNumber).padStart(2, "0")}</span>
        <span>{entry.year}</span>
        <span className="entry-venue">{entry.venue}</span>
      </div>

      <div className="entry-body">
        {entry.acronym ? <p className="entry-acronym">{entry.acronym}</p> : null}
        <h3 className="entry-title">
          {titleHref ? (
            <a href={titleHref} target="_blank" rel="noreferrer" className="entry-title-link">
              {entry.title}
            </a>
          ) : (
            entry.title
          )}
        </h3>
        <p className="entry-authors">{renderAuthors(entry.authors)}</p>
        <p className="entry-summary">{entry.summary}</p>

        <div className="entry-footer">
          {entry.metric ? <Metric metric={entry.metric} /> : null}
          <Actions actions={entry.actions} />
        </div>

        {entry.media?.image ? (
          <figure className="entry-figure">
            <div className="entry-figure-frame">
              <Image
                src={entry.media.image}
                alt={entry.media.alt}
                className="entry-figure-image"
                sizes="(min-width: 1024px) 860px, 100vw"
              />
            </div>
            {entry.caption ? (
              <figcaption className="figure-caption">
                <span className="figure-label">Fig. {figureNumber}</span> {entry.caption}
              </figcaption>
            ) : null}
          </figure>
        ) : null}
      </div>
    </article>
  );
}
