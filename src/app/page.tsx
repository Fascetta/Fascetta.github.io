import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowDown } from "lucide-react";

import { EmailLink } from "@/components/email-link";
import { ResearchEntry, type ResearchAction, type ResearchEntryData } from "@/components/research-entry";
import { SiteFooter } from "@/components/site-footer";
import { sections } from "@/components/site-header";
import { SocialIcon } from "@/components/social-icon";
import { WeightField } from "@/components/weight-field";
import { experience } from "@/data/experience";
import { honors, type HonorItem } from "@/data/honors";
import { news } from "@/data/news";
import { profile } from "@/data/profile";
import { publications } from "@/data/publications";
import { getProjectBySlug, thesis, type ResearchProject } from "@/data/research";
import { siteConfig } from "@/data/site";
import profileImage from "@/img/portrait-christian-bianchi.webp";

// Honors beyond this count sit behind a "Show all" toggle.
const VISIBLE_HONORS = 7;

function PersonSchema() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: siteConfig.url,
    jobTitle: profile.role,
    sameAs: profile.socialLinks.filter((link) => link.href.startsWith("http")).map((link) => link.href),
    affiliation: [
      { "@type": "CollegeOrUniversity", name: "Sapienza University of Rome" },
      { "@type": "CollegeOrUniversity", name: "University of Tübingen" },
      { "@type": "Organization", name: "ItalAI" },
    ],
    alumniOf: { "@type": "CollegeOrUniversity", name: "Sapienza University of Rome" },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}

function Section({ id, children, note }: { id: (typeof sections)[number]["id"]; children: ReactNode; note?: string }) {
  const index = sections.findIndex((section) => section.id === id);
  return (
    <section id={id} className="section shell">
      <header className="section-rail">
        <p className="section-index">{String(index + 1).padStart(2, "0")}</p>
        <h2 className="section-title">{sections[index].label}</h2>
        {note ? <p className="section-note">{note}</p> : null}
      </header>
      <div className="section-content">{children}</div>
    </section>
  );
}

function SocialLinks() {
  const ordered = [...profile.socialLinks].sort(
    (left, right) => (left.heroOrder ?? Infinity) - (right.heroOrder ?? Infinity),
  );
  return (
    <ul className="hero-links">
      {ordered.map((link) => (
        <li key={link.label}>
          <a href={link.href} target="_blank" rel="noreferrer" className="hero-link">
            <SocialIcon label={link.label} />
            {link.label === "Scholar" ? "Google Scholar" : link.label}
          </a>
        </li>
      ))}
      <li>
        <EmailLink encoded={profile.emailEncoded} className="hero-link">
          <SocialIcon label="Email" />
          Email
        </EmailLink>
      </li>
    </ul>
  );
}

function toEntry(project: ResearchProject): ResearchEntryData {
  const publication = publications.find((item) => item.title === project.title);
  const links = { ...publication?.links, ...project.links };
  const actions: ResearchAction[] = [];
  if (links.paper) actions.push({ href: links.paper, label: "Paper" });
  if (links.arxiv) actions.push({ href: links.arxiv, label: "arXiv" });
  if (links.code) actions.push({ href: links.code, label: "Code" });
  if (links.project?.startsWith("http")) actions.push({ href: links.project, label: "Project page" });
  if (publication?.links.bibtex) actions.push({ href: "", label: "BibTeX", bibtex: publication.links.bibtex });

  return {
    slug: project.slug,
    acronym: project.acronym,
    year: project.year,
    venue: publication?.statusOrVenue ?? [project.status, project.venue].filter(Boolean).join(" · "),
    title: project.title,
    authors: project.authors,
    summary: project.summary,
    actions,
    metric: project.metric,
    media: project.media,
    caption: project.media?.caption,
  };
}

function HonorRow({ item }: { item: HonorItem }) {
  return (
    <li className="honor-row">
      <span className="honor-year">{item.year}</span>
      <span className="honor-title">{item.title}</span>
      {item.subtitle ? <span className="honor-subtitle">{item.subtitle}</span> : null}
    </li>
  );
}

export default function HomePage() {
  const featured = ["spell", "wizard"]
    .map((slug) => getProjectBySlug(slug))
    .filter((project): project is ResearchProject => Boolean(project))
    .map(toEntry);

  const resqu = getProjectBySlug("resqu");
  const thesisPublication = publications.find((item) => item.title === thesis.title);
  const earlier: ResearchEntryData[] = [
    ...(resqu ? [toEntry(resqu)] : []),
    {
      slug: "thesis",
      year: 2024,
      venue: thesis.meta,
      title: thesis.title,
      authors: ["Christian Bianchi"],
      summary: thesis.short,
      actions: thesisPublication?.links.code ? [{ href: thesisPublication.links.code, label: "Code" }] : [],
      metric: thesis.metric,
    },
  ];

  const bio = profile.about.filter((_, index) => index !== 1);
  const education = [...profile.education].sort((left, right) => (right.heroOrder ?? 0) - (left.heroOrder ?? 0));

  return (
    <>
      <PersonSchema />
      <main id="top">
        <section className="hero shell" aria-labelledby="hero-name">
          <div className="hero-copy">
            {profile.availability ? (
              <a href="#contact" className="availability">
                <span className="availability-dot" aria-hidden="true" />
                {profile.availability}
              </a>
            ) : null}
            <p className="kicker">{profile.role}</p>
            <h1 id="hero-name" className="hero-name">
              Christian <em>Bianchi</em>
            </h1>
            <p className="hero-headline">{profile.headline}</p>
            <SocialLinks />
          </div>
          <div className="hero-figure">
            <WeightField />
          </div>
          <dl className="hero-currently">
            <dt className="kicker">Currently</dt>
            {profile.currently.map((item) => (
              <dd key={item.role}>
                <span className="currently-role">{item.role}</span>
                <span className="currently-place">{item.place}</span>
              </dd>
            ))}
            <dd className="hero-scroll">
              <a href="#research" className="hero-scroll-link">
                Selected research
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              </a>
            </dd>
          </dl>
        </section>

        <Section id="about">
          <div className="about-grid">
            <div className="about-portrait">
              <Image
                src={profileImage}
                alt="Portrait of Christian Bianchi."
                className="about-portrait-image"
                sizes="(min-width: 1024px) 280px, 60vw"
              />
            </div>
            <div className="about-copy">
              {bio.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
              <ul className="education-list">
                {education.map((item) => (
                  <li key={item.degree} className="education-row">
                    <span className="education-period">{item.period}</span>
                    <span className="education-degree">{item.degree}</span>
                    <span className="education-place">
                      {item.institutions.map((institution) => institution.name).join(" · ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        <Section id="research" note="Generating weight updates that adapt vision-language-action policies to new tasks, and earlier work on generative models and calibration. Current work turns surprises into weight edits: steering frozen humanoid controllers, and letting vision-language agents learn from where their expectations were wrong.">
          <div className="entries">
            {featured.map((entry, index) => (
              <ResearchEntry key={entry.slug} entry={entry} index={index} />
            ))}
          </div>
          <h3 className="subhead">Earlier work</h3>
          <div className="entries">
            {earlier.map((entry, index) => (
              <ResearchEntry key={entry.slug} entry={entry} index={featured.length + index} variant="compact" />
            ))}
          </div>
        </Section>

        <Section id="news">
          <ol className="log">
            {news.map((item) => (
              <li key={`${item.date}-${item.text}`} className="log-row">
                <span className="log-date">{item.date}</span>
                <span className="log-text">
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noreferrer" className="inline-link">
                      {item.text}
                    </a>
                  ) : (
                    item.text
                  )}
                </span>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="experience">
          <ol className="roles">
            {experience.map((item) => {
              const kind = item.trajectoryTone?.includes("industry") ? "Industry" : "Research";
              const org = item.href ? (
                <a href={item.href} target="_blank" rel="noreferrer" className="inline-link">
                  {item.organization}
                </a>
              ) : (
                item.organization
              );
              return (
                <li key={`${item.organization}-${item.role}`} className="role-row">
                  <div className="role-logo">
                    {item.logo ? <Image src={item.logo} alt={item.logoAlt ?? ""} className="role-logo-image" /> : null}
                  </div>
                  <div className="role-main">
                    <p className="role-org">{org}</p>
                    <p className="role-title">
                      {item.role}
                      {item.supervisor ? (
                        <span className="role-supervisor">
                          {" "}
                          · with{" "}
                          <a href={item.supervisor.href} target="_blank" rel="noreferrer" className="inline-link">
                            {item.supervisor.name}
                          </a>
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <div className="role-side">
                    <span className="role-period">{item.period}</span>
                    <span className="role-kind" data-kind={kind.toLowerCase()}>
                      {kind} · {item.location}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>

        <Section id="recognition" note="Talks, honors, selections and service.">
          <ul className="honors">
            {honors.slice(0, VISIBLE_HONORS).map((item) => (
              <HonorRow key={`${item.year}-${item.title}-${item.subtitle}`} item={item} />
            ))}
          </ul>
          {honors.length > VISIBLE_HONORS ? (
            <details className="more">
              <summary className="more-toggle">
                <span className="more-show">Show all ({honors.length - VISIBLE_HONORS} more)</span>
                <span className="more-hide">Show fewer</span>
              </summary>
              <ul className="honors">
                {honors.slice(VISIBLE_HONORS).map((item) => (
                  <HonorRow key={`${item.year}-${item.title}-${item.subtitle}`} item={item} />
                ))}
              </ul>
            </details>
          ) : null}
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
