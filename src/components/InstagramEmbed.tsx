import { useEffect, useRef, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { normalizeInstagramUrl } from "@/lib/embed";

declare global {
  interface Window { instgrm?: { Embeds: { process: () => void } } }
}

const SCRIPT_SRC = "https://www.instagram.com/embed.js";
// Tempo generoso: conexões lentas não devem ser tratadas como erro.
const LOAD_TIMEOUT_MS = 25000;
// Mesma caixa do player do TikTok, para os players ficarem equilibrados.
const BOX_STYLE = { maxWidth: 325, height: "min(75vh, 740px)" } as const;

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

type State = "idle" | "loading" | "loaded" | "unavailable" | "error";

export function InstagramEmbed({ url, title }: { url: string; title: string }) {
  const safe = normalizeInstagramUrl(url);
  const rootRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<State>(safe ? "idle" : "unavailable");

  useEffect(() => {
    const el = rootRef.current;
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
      if (!cancelled) setState(s => (s === "loading" ? "unavailable" : s));
    }, LOAD_TIMEOUT_MS);
    const observer = new MutationObserver(() => {
      const iframe = wrapRef.current?.querySelector("iframe");
      if (iframe && !cancelled && !iframe.dataset.cdoBound) {
        iframe.dataset.cdoBound = "1";
        iframe.setAttribute("title", `Instagram: ${title}`);
        iframe.addEventListener("load", () => !cancelled && setState("loaded"), { once: true });
      }
    });
    if (wrapRef.current) observer.observe(wrapRef.current, { childList: true, subtree: true });
    loadInstagramScript()
      .then(() => { if (!cancelled) requestAnimationFrame(() => window.instgrm?.Embeds.process()); })
      .catch(() => { if (!cancelled) setState("error"); });
    return () => {
      cancelled = true; window.clearTimeout(timer); observer.disconnect();
    };
  }, [visible, safe, title]);

  const failed = state === "unavailable" || state === "error";
  const loaded = state === "loaded";

  return (
    <section ref={rootRef} aria-label={`Vídeo do Instagram: ${title}`} aria-busy={!loaded && !failed} className="w-full max-w-full">
      {failed ? (
        <div role="alert" className="mx-auto flex w-full flex-col items-center gap-2 rounded-2xl border border-border bg-card px-4 py-4 text-center" style={{ maxWidth: BOX_STYLE.maxWidth }}>
          <p className="text-sm text-muted-foreground">Este conteúdo do Instagram não está disponível no momento.</p>
          {safe && (
            <a href={safe} target="_blank" rel="noopener noreferrer" aria-label="Abrir no Instagram (abre em nova aba)"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold uppercase text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ExternalLink size={14} aria-hidden="true" /> Abrir no Instagram
            </a>
          )}
        </div>
      ) : (
        <>
          {!loaded && (
            <div role="status" className="mx-auto flex h-14 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card text-sm text-muted-foreground" style={{ maxWidth: BOX_STYLE.maxWidth }}>
              <Loader2 className="animate-spin" size={16} aria-hidden="true" /> Carregando Instagram…
            </div>
          )}
          {/* Enquanto carrega, o embed fica com altura zero para não ocupar espaço. */}
          <div
            className="mx-auto w-full overflow-y-auto overflow-x-hidden rounded-2xl border border-border bg-card"
            style={loaded ? BOX_STYLE : { maxWidth: BOX_STYLE.maxWidth, height: 0, border: 0 }}
          >
            <div ref={wrapRef} className="[&_iframe]:!min-w-0 [&_iframe]:!max-w-full [&_iframe]:!m-0 [&_iframe]:!border-0 [&_iframe]:!rounded-none [&_.instagram-media]:!min-w-0 [&_.instagram-media]:!max-w-full [&_.instagram-media]:!m-0">
              {visible && safe && (
                <blockquote className="instagram-media" data-instgrm-permalink={safe} data-instgrm-version="14" style={{ width: "100%", margin: 0 }}>
                  <a href={safe} target="_blank" rel="noopener noreferrer">Ver no Instagram</a>
                </blockquote>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
