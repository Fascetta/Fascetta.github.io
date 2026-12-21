import { ArrowUpRight } from "lucide-react";

import { EmailLink } from "@/components/email-link";
import { SocialIcon } from "@/components/social-icon";
import { profile } from "@/data/profile";
import { formatLastUpdated, siteConfig } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="shell">
        <div className="footer-grid">
          <div>
            <p className="kicker">Contact</p>
            <h2 className="footer-title">
              {profile.availability
                ? "I'm looking for a PhD position in adaptive agents, weight-space learning or robot policies."
                : "Open to conversations about adaptive agents, weight-space learning and robot policies."}
            </h2>
          </div>
          <div className="footer-links">
            <EmailLink encoded={profile.emailEncoded} className="footer-email">
              <SocialIcon label="Email" className="h-4 w-4" />
              Send an email
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </EmailLink>
            <ul className="footer-list">
              {profile.socialLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href} target="_blank" rel="noreferrer" className="footer-link">
                    <SocialIcon label={link.label} />
                    {link.label === "Scholar" ? "Google Scholar" : link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <span>
            © {siteConfig.lastUpdated.slice(0, 4)} {profile.name}
          </span>
          <span>Last updated {formatLastUpdated()}</span>
        </div>
      </div>
    </footer>
  );
}
