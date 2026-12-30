import Link from "next/link";

import { CommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/theme-toggle";
import { profile } from "@/data/profile";

export const sections = [
  { id: "about", label: "About" },
  { id: "research", label: "Research" },
  { id: "news", label: "News" },
  { id: "experience", label: "Experience" },
  { id: "recognition", label: "Talks & recognition" },
] as const;

export function SiteHeader() {
  const cv = profile.socialLinks.find((link) => link.label === "CV");

  return (
    <header className="site-header">
      <div className="site-header-inner shell">
        <Link href="/" className="site-brand" aria-label={`${profile.name}, home`}>
          <span className="site-brand-mark" aria-hidden="true">
            CB
          </span>
          <span className="site-brand-name">{profile.name}</span>
        </Link>
        <nav aria-label="Primary" className="site-nav">
          {sections.slice(1).map((section, index) => (
            <Link key={section.id} href={`/#${section.id}`} className="site-nav-link">
              <span className="site-nav-index">{String(index + 2).padStart(2, "0")}</span>
              {section.label}
            </Link>
          ))}
        </nav>
        <div className="site-header-actions">
          {cv ? (
            <a href={cv.href} className="site-cv" target="_blank" rel="noreferrer">
              CV
            </a>
          ) : null}
          <CommandPalette sections={sections} />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
