import { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { normalizeInstagramUrl } from "@/lib/embed";

declare global {
  interface Window { instgrm?: { Embeds: { process: () => void } } }
}

const SCRIPT_SRC = "https://www.instagram.com/embed.js";
let scriptPromise: Promise<void> | null = null;

function loadInstagramScript(): Promise<void> {
  if (window.instgrm) return Promise.resolve();
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
    const s = existing ?? document.createElement("script");
    s.addEventListener("load", () => resolve());
    s.addEventListener("error", () => { scriptPromise = null; s.remove(); reject(new Error("instagram")); });
    if (!existing) { s.src = SCRIPT_SRC; s.async = true; document.body.appendChild(s); }
  });
  return scriptPromise;
}

type State = "idle" | "loading" | "ready" | "error";

export function InstagramEmbed({ url, title }: { url: string; title: string }) {
  const safe = normalizeInstagramUrl(url);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<State>(safe ? "idle" : "error");

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !safe) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const io = new IntersectionObserver((e) => { if (e.some(x => x.isIntersecting)) { setVisible(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [safe]);

  useEffect(() => {
    if (!visible || !safe) return;
    let cancelled = false;
    setState("loading");
    if (!navigator.onLine) { setState("error"); return; }
    const timer = window.setTimeout(() => {
      if (!cancelled && !wrapRef.current?.querySelector("iframe")) setState("error");
    }, 12000);
    const observer = new MutationObserver(() => {
      const iframe = wrapRef.current?.querySelector("iframe");
      if (iframe && !cancelled) {
        iframe.setAttribute("title", `Instagram: ${title}`);
        iframe.addEventListener("load", () => !cancelled && setState("ready"), { once: true });
        window.setTimeout(() => !cancelled && setState(s => (s === "loading" ? "ready" : s)), 4000);
      }
    });
    if (wrapRef.current) observer.observe(wrapRef.current, { childList: true, subtree: true });
    loadInstagramScript()
      .then(() => { if (!cancelled) window.instgrm?.Embeds.process(); })
      .catch(() => { if (!cancelled) setState("error"); });
    return () => { cancelled = true; window.clearTimeout(timer); observer.disconnect(); };
  }, [visible, safe, title]);

  const openLink = safe ?? undefined;

  return (
    <section aria-label={`Vídeo do Instagram: ${title}`} className="w-full max-w-full overflow-hidden rounded-2xl border border-border bg-card">
      {state === "error" ? (
        <div role="status" className="flex flex-col items-center gap-3 p-6 text-center">
          <p className="text-sm text-muted-foreground">Este conteúdo do Instagram não está disponível no momento.</p>
          {openLink && (
            <a href={openLink} target="_blank" rel="noopener noreferrer" aria-label="Abrir no Instagram (abre em nova aba)"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold uppercase text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ExternalLink size={16} aria-hidden="true" /> Abrir no Instagram
            </a>
          )}
        </div>
      ) : (
        <div className="relative min-h-[200px]">
          {state !== "ready" && (
            <div role="status" className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="animate-spin" size={18} aria-hidden="true" /> Carregando Instagram…
            </div>
          )}
          <div ref={wrapRef} className="[&_iframe]:!min-w-0 [&_iframe]:!max-w-full [&_.instagram-media]:!min-w-0 [&_.instagram-media]:!max-w-full [&_.instagram-media]:!m-0">
            {visible && safe && (
              <blockquote className="instagram-media" data-instgrm-permalink={safe} data-instgrm-version="14" style={{ width: "100%", margin: 0 }}>
                <a href={safe} target="_blank" rel="noopener noreferrer">Ver no Instagram</a>
              </blockquote>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
