import type { StaticImageData } from "next/image";

import sapienzaLogo from "@/img/logo-sapienza-university-of-rome.webp";
import tubingenLogo from "@/img/logo-university-of-tuebingen.webp";

export type SocialLinkLabel = "GitHub" | "Scholar" | "LinkedIn" | "CV" | "Email";

export type SocialLink = {
  label: SocialLinkLabel;
  href: string;
  heroOrder?: number;
};

export type EducationInstitution = {
  name: string;
  href?: string;
  logo?: StaticImageData;
  logoAlt?: string;
};

export type EducationItem = {
  degree: string;
  period: string;
  note: string;
  institutions: EducationInstitution[];
  heroOrder?: number;
};

export const profile = {
  name: "Christian Bianchi",
  // Citation-style name for the compact header.
  shortName: "Bianchi C.",
  role: "Researcher in Adaptive & Multimodal AI",
  // One-sentence research statement for the top of the page.
  headline:
    "Learned systems are frozen after training. I study how a deployed model can turn the gap between what it expected and what happened into lasting improvements to its own weights: edits that are fast, build up over time, and can be undone, without forgetting what it already knows.",
  // Shown as a notice at the top of the page and in the contact footer. Set to "" to hide it.
  availability: "Looking for PhD positions",
  // What I am doing right now, shown under the headline.
  currently: [
    { role: "Visiting Researcher", place: "Autonomous Learning Group, Tübingen" },
    { role: "R&D Scientist", place: "ItalAI, Rome" },
    { role: "M.Sc. Computer Science", place: "Sapienza University of Rome" },
  ],
  about: [
    "I am finishing an M.Sc. in Computer Science at Sapienza University of Rome, and I am writing my master's thesis at the University of Tübingen with Georg Martius and Fabio Galasso. I am also an R&D Scientist at ItalAI.",
    "My research asks how a deployed system can turn the difference between what it expected and what happened into lasting improvement, without forgetting what it already knows.",
    "I treat a pretrained model as a protected core and each surprise as a counterexample: the system writes an edit into its weights to account for it, and keeps the edit only if it fixes the problem and preserves what worked before. To be practical, such edits have to be fast (a single forward pass, not gradient training), cumulative, so improvements build on each other, and reversible, so an edit that does not help can be removed.",
    "This grew out of a year and a half leading two robot-learning projects as first author with Fabio Galasso. WIZARD generates, from a language instruction and one demonstration, the weights that specialize a robot policy to a new task, with no test-time optimization; SPELL composes such adaptations over long tasks. I designed their data collection, architecture and benchmarks, coordinated other Ph.D. students' experiments, and guided two theses.",
    "My thesis studies how to steer a pretrained humanoid controller through its weights, after training and without retraining it, along trade-offs such as accuracy versus smoothness. In parallel, I am working on turning evidence about where an agent's expectations were wrong into weight edits for vision-language agents.",
  ],
  education: [
    {
      degree: "B.Sc. in Applied C.S. and AI",
      period: "2021 - 2024",
      note: "Thesis: Calibrating Neural Networks via Radius Regularization.",
      heroOrder: 1,
      institutions: [
        {
          name: "Sapienza University of Rome",
          href: "https://www.uniroma1.it/it/",
          logo: sapienzaLogo,
          logoAlt: "Sapienza University of Rome logo.",
        },
      ],
    },
    {
      degree: "M.Sc. in Computer Science",
      period: "2025 - 2027",
      note: "Master's studies at Sapienza University of Rome with an Erasmus+ research visit at the University of Tübingen.",
      heroOrder: 2,
      institutions: [
        {
          name: "Sapienza University of Rome",
          href: "https://www.uniroma1.it/it/",
          logo: sapienzaLogo,
          logoAlt: "Sapienza University of Rome logo.",
        },
        {
          name: "University of Tübingen",
          href: "https://uni-tuebingen.de/",
          logo: tubingenLogo,
          logoAlt: "University of Tübingen logo.",
        },
      ],
    },
  ] satisfies EducationItem[],
  socialLinks: [
    {
      label: "GitHub",
      href: "https://github.com/Fascetta",
      heroOrder: 1,
    },
    {
      label: "Scholar",
      href: "https://scholar.google.com/citations?user=RYcjd98AAAAJ&hl=en",
      heroOrder: 2,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/christianbianchiit/",
      heroOrder: 3,
    },
    {
      label: "CV",
      href: "/Christian_Bianchi_CV.pdf",
      heroOrder: 4,
    },
  ] satisfies SocialLink[],
  // Base64 so the address never appears as plain text in the exported HTML; decoded on click by EmailLink.
  emailEncoded: "Y2guYmlhbmNoaTAyQGdtYWlsLmNvbQ==",
} as const;
