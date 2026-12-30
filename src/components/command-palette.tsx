"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Code2,
  CornerDownLeft,
  FileText,
  Hash,
  Mail,
  Moon,
  Quote,
  Search,
} from "lucide-react";

import { profile } from "@/data/profile";
import { publications } from "@/data/publications";
import { researchProjects } from "@/data/research";

type Command = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords: string;
  icon: React.ReactNode;
  run: () => void | Promise<void>;
};

const iconClass = "h-4 w-4";

function openExternal(href: string) {
  window.open(href, "_blank", "noopener,noreferrer");
}

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Storage can be blocked; the switch still applies for this visit.
  }
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Scores a fuzzy subsequence match; consecutive and word-start hits score higher. -1 means no match.
function score(query: string, text: string) {
  if (!query) return 0;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  const direct = t.indexOf(q);
  if (direct !== -1) return 1000 - direct;
  let qi = 0;
  let s = 0;
  let streak = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) {
      streak++;
      s += 1 + streak * 2 + (i === 0 || t[i - 1] === " " ? 5 : 0);
      qi++;
    } else {
      streak = 0;
    }
  }
  return qi === q.length ? s : -1;
}

export function CommandPalette({ sections }: { sections: ReadonlyArray<{ id: string; label: string }> }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- platform is only known on the client
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
  }, []);

  const flash = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 1800);
  }, []);

  const commands = useMemo<Command[]>(() => {
    const go = (hash: string) => () => router.push(`/#${hash}`);
    const list: Command[] = sections.map((section) => ({
      id: `s-${section.id}`,
      group: "Navigate",
      label: section.label,
      keywords: `section ${section.id}`,
      icon: <Hash className={iconClass} />,
      run: go(section.id),
    }));

    for (const project of researchProjects) {
      const pub = publications.find((p) => p.title.toLowerCase() === project.title.toLowerCase() || (!!p.links.arxiv && p.links.arxiv === project.links.arxiv));
      const links = { ...pub?.links, ...project.links };
      const kw = `${project.acronym} ${project.title} ${project.venue ?? ""} ${project.year}`;
      if (links.arxiv)
        list.push({ id: `${project.slug}-arxiv`, group: project.acronym, label: `${project.acronym} · Read on arXiv`, hint: project.title, keywords: `${kw} paper pdf arxiv`, icon: <FileText className={iconClass} />, run: () => openExternal(links.arxiv!) });
      if (links.project)
        list.push({ id: `${project.slug}-page`, group: project.acronym, label: `${project.acronym} · Project page`, hint: project.title, keywords: `${kw} website demo`, icon: <ArrowUpRight className={iconClass} />, run: () => openExternal(links.project!) });
      if (links.code)
        list.push({ id: `${project.slug}-code`, group: project.acronym, label: `${project.acronym} · Source code`, hint: project.title, keywords: `${kw} github code repo`, icon: <Code2 className={iconClass} />, run: () => openExternal(links.code!) });
      const bib = pub?.links.bibtex;
      if (bib)
        list.push({ id: `${project.slug}-bib`, group: project.acronym, label: `${project.acronym} · Copy BibTeX`, hint: project.title, keywords: `${kw} cite citation bibtex`, icon: <Quote className={iconClass} />, run: async () => flash((await copyText(bib)) ? `${project.acronym} BibTeX copied` : "Copy failed") });
    }

    for (const link of profile.socialLinks) {
      list.push({ id: `l-${link.label}`, group: "Links", label: link.label === "CV" ? "Open CV (PDF)" : `Open ${link.label}`, keywords: `${link.label} profile resume social`, icon: <ArrowUpRight className={iconClass} />, run: () => openExternal(link.href) });
    }

    list.push(
      { id: "a-email", group: "Actions", label: "Copy email address", keywords: "contact mail write", icon: <Mail className={iconClass} />, run: async () => flash((await copyText(atob(profile.emailEncoded))) ? "Email copied" : "Copy failed") },
      {
        id: "a-theme",
        group: "Actions",
        label: "Toggle dark / light theme",
        keywords: "dark light mode appearance",
        icon: <Moon className={iconClass} />,
        run: toggleTheme,
      },
    );
    return list;
  }, [router, flash, sections]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return commands;
    const lower = q.toLowerCase();
    // Labels match fuzzily; keywords and hints only as substrings, so short queries stay precise.
    return commands
      .map((c) => {
        const label = score(q, c.label);
        const extra = `${c.keywords} ${c.hint ?? ""}`.toLowerCase().includes(lower) ? 100 : -1;
        return { c, s: Math.max(label >= 0 ? label + 200 : -1, extra) };
      })
      .filter((r) => r.s >= 0)
      .sort((a, b) => b.s - a.s)
      .map((r) => r.c);
  }, [commands, query]);

  // Global shortcut: Ctrl/Cmd+K toggles, "/" opens when not typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-palette", onOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset when reopened
      setQuery("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const execute = (cmd: Command | undefined) => {
    if (!cmd) return;
    setOpen(false);
    void cmd.run();
  };

  const onInputKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (results.length ? (a + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (results.length ? (a - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      execute(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <>
      <button type="button" className="cmdk-trigger" onClick={() => setOpen(true)} aria-label="Open command palette" title="Search (Ctrl/⌘ K)">
        <Search aria-hidden="true" className="h-4 w-4" />
        <kbd className="cmdk-kbd">{isMac ? "⌘" : "Ctrl"} K</kbd>
      </button>

      {open && createPortal(
        <div className="cmdk-backdrop" onMouseDown={() => setOpen(false)}>
          <div className="cmdk-dialog" role="dialog" aria-modal="true" aria-label="Command palette" onMouseDown={(e) => e.stopPropagation()}>
            <div className="cmdk-input-row">
              <Search aria-hidden="true" className="h-4 w-4 cmdk-muted" />
              <input
                ref={inputRef}
                className="cmdk-input"
                placeholder="Search papers, links, actions…"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onInputKey}
                role="combobox"
                aria-expanded="true"
                aria-controls="cmdk-list"
                aria-activedescendant={results[active] ? `cmdk-${results[active].id}` : undefined}
              />
              <kbd className="cmdk-kbd">Esc</kbd>
            </div>
            <ul id="cmdk-list" ref={listRef} className="cmdk-list" role="listbox">
              {results.length === 0 && <li className="cmdk-empty">No results for “{query}”</li>}
              {results.map((cmd, i) => {
                const header = !query && cmd.group !== results[i - 1]?.group ? cmd.group : null;
                return (
                  <li key={cmd.id} role="presentation">
                    {header && <div className="cmdk-group">{header}</div>}
                    <div
                      id={`cmdk-${cmd.id}`}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      className="cmdk-item"
                      onMouseMove={() => setActive(i)}
                      onClick={() => execute(cmd)}
                    >
                      <span className="cmdk-icon">{cmd.icon}</span>
                      <span className="cmdk-text">
                        <span className="cmdk-label">{cmd.label}</span>
                        {cmd.hint && <span className="cmdk-hint">{cmd.hint}</span>}
                      </span>
                      {i === active && <CornerDownLeft aria-hidden="true" className="h-3.5 w-3.5 cmdk-muted" />}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="cmdk-footer">
              <span><kbd className="cmdk-kbd">↑</kbd><kbd className="cmdk-kbd">↓</kbd> navigate</span>
              <span><kbd className="cmdk-kbd">↵</kbd> select</span>
              <span className="cmdk-footer-brand">{profile.name}</span>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {toast && (
        <div className="cmdk-toast" role="status">
          {toast}
        </div>
      )}
    </>
  );
}
