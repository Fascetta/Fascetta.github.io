"use client";

import { useState } from "react";
import { Check, Quote } from "lucide-react";

export function CopyBibtexButton({ bibtex }: { bibtex: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(bibtex);
      ok = true;
    } catch {
      // Clipboard API can be blocked (insecure context, permissions); fall back to a selected textarea.
      const area = document.createElement("textarea");
      area.value = bibtex;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      area.remove();
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="project-action"
      aria-label={copied ? "BibTeX copied" : "Copy BibTeX citation"}
      title="Copy BibTeX"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Quote className="h-3.5 w-3.5" />}
      <span aria-live="polite">{copied ? "Copied" : "BibTeX"}</span>
    </button>
  );
}
