import { LockedLetra } from "@/components/LockedLetra";
import { PointAuthorship } from "@/components/PointAuthorship";
import { PointVersionNavigation, usePointVersion } from "@/components/PointVersionNavigation";
import { Heart, Pencil, Trash2, Mic2, ArrowUp, ArrowDown, Volume2, Pause, Drum, Share2, Copy, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { getEmbedInfo, type EmbedKind } from "@/lib/embed";
import { type Ponto, TOQUE_OPTIONS, CLASSIFICACAO_OPTIONS } from "@/contexts/PontosContext";
import { YoutubeGlyph, SpotifyGlyph, TikTokGlyph } from "@/components/MediaIcons";

interface PontoCardProps {
  ponto: Ponto;
  isPlaying: boolean;
  isFavorite: boolean;
  visitorMode?: boolean;
  showFavorite?: boolean;
  highlight?: string;
  categoryColor?: string | null;
  index?: number;
  onTogglePlay: (id: string) => void;
  onPlayVersion?: (ponto: Ponto) => void;
  onToggleFavorite: (id: string) => void;
  onEdit?: (ponto: Ponto) => void;
  onDelete?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onDragStart?: (id: string) => void;
  onDragOver?: (id: string) => void;
  onDrop?: () => void;
  onOpenFullscreen?: (ponto: Ponto) => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
}


const norm = (s: string) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function renderHighlighted(text: string, query?: string) {
  const q = (query || "").trim();
  if (!q) return text;
  const nText = norm(text);
  const nQuery = norm(q);
  if (!nQuery || !nText.includes(nQuery)) return text;
  const parts: React.ReactNode[] = [];
  let i = 0;
  let idx = nText.indexOf(nQuery);
  let k = 0;
  while (idx !== -1) {
    if (idx > i) parts.push(text.slice(i, idx));
    parts.push(
      <mark key={k++} className="bg-accent/40 text-accent-foreground font-bold rounded px-0.5">
        {text.slice(idx, idx + nQuery.length)}
      </mark>
    );
    i = idx + nQuery.length;
    idx = nText.indexOf(nQuery, i);
  }
  if (i < text.length) parts.push(text.slice(i));
  return parts;
}

const PontoCard = ({ ponto: originalPonto, isPlaying, isFavorite, visitorMode = false, showFavorite = false, highlight, categoryColor, index = 0, onTogglePlay, onPlayVersion, onToggleFavorite, onEdit, onDelete, onMoveUp, onMoveDown, onDragStart, onDragOver, onDrop, onOpenFullscreen, canMoveUp, canMoveDown }: PontoCardProps) => {
  const selection = usePointVersion(originalPonto);
  const ponto = selection.point;
  const changeVersion = (next: number) => { if (isPlaying) onTogglePlay(ponto.id); selection.change(next); };
  const handleShare = async () => {
    const url = `${window.location.origin}/ponto/${ponto.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: ponto.nome, url, text: url });
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
      }
    } catch {
      // usuário cancelou
    }
  };

  const handleCopyLetra = async () => {
    try {
      await navigator.clipboard.writeText(ponto.letra);
      toast.success("Letra copiada!");
    } catch {
      toast.error("Não foi possível copiar a letra.");
    }
  };

  const { isAdmin, can } = useAuth();
  const embed = getEmbedInfo(ponto.audio);
  const hasMedia = embed.kind !== "none";
  const subs = ponto.subcategorias;
  const toqueLabel = TOQUE_OPTIONS.find((t) => t.value === ponto.toque)?.label;
  const classifLabels = ponto.classificacoes
    .map((c) => CLASSIFICACAO_OPTIONS.find((o) => o.value === c))
    .filter(Boolean) as { value: string; label: string }[];

  const canEdit = !!onEdit && !visitorMode && (isAdmin || can("edit_pontos"));
  const canDelete = !!onDelete && !visitorMode && (isAdmin || can("delete_pontos"));
  const canFavorite = !visitorMode && (isAdmin || can("favorite"));
  const canPlay = true; // Player liberado para todos, inclusive visitantes

  const color = categoryColor || null;
  const cardStyle: React.CSSProperties = color
    ? {
        borderColor: `${color}55`,
        boxShadow: isPlaying
          ? `0 0 0 2px ${color}66, 0 10px 30px -10px ${color}80`
          : `0 4px 20px -6px ${color}55`,
      }
    : {};
  const accentBarStyle: React.CSSProperties = color ? { backgroundColor: `${color}80` } : {};


  return (
    <div
      draggable={!!onDragStart}
      onDragStart={() => onDragStart?.(ponto.id)}
      onDragOver={(e) => { e.preventDefault(); onDragOver?.(ponto.id); }}
      onDrop={onDrop}
      style={{ ...cardStyle, animationDelay: `${Math.min(index, 12) * 40}ms` }}
      className={`bg-card/60 backdrop-blur-xl supports-[backdrop-filter]:bg-card/50 rounded-2xl border border-border shadow-sm overflow-hidden transition-all duration-300 animate-fade-in opacity-0 [animation-fill-mode:forwards] ${onDragStart ? "cursor-grab active:cursor-grabbing" : ""} ${isPlaying ? "ring-2 ring-accent/40" : "hover:shadow-md"}`}
    >

      <div {...selection.swipe} className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-[11rem]">
            <h3 className="font-display text-base sm:text-lg font-bold text-card-foreground leading-tight uppercase">
              {ponto.nome}
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              {ponto.categoria}{subs.length > 0 ? ` › ${subs.join(" • ")}` : ""}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
              <PointAuthorship autor={ponto.autor} />
              {toqueLabel && (
                <div className="flex items-center gap-1.5 text-xs">
                  <Drum size={12} className="text-accent shrink-0" />
                  <span className="text-muted-foreground uppercase tracking-wide font-semibold">Toque:</span>
                  <span className="text-card-foreground font-medium">{toqueLabel}</span>
                </div>
              )}
              {ponto.puxador && (
                <div className="flex items-center gap-1.5 text-xs">
                  <Mic2 size={12} className="text-accent shrink-0" />
                  <span className="text-muted-foreground uppercase tracking-wide font-semibold">Puxa:</span>
                  <span className="text-card-foreground font-medium truncate">{ponto.puxador}</span>
                </div>
              )}
            </div>
            {classifLabels.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {classifLabels.map((c) => (
                  <span
                    key={c.value}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-accent/15 text-accent-strong border border-accent/30"
                  >
                    {c.label}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-auto">
            {isAdmin && !visitorMode && onMoveUp && (
              <button
                onClick={() => onMoveUp(ponto.id)}
                disabled={!canMoveUp}
                className="p-2 rounded-lg hover:bg-muted transition-all active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Mover para cima"
              >
                <ArrowUp size={16} className="text-muted-foreground" />
              </button>
            )}
            {isAdmin && !visitorMode && onMoveDown && (
              <button
                onClick={() => onMoveDown(ponto.id)}
                disabled={!canMoveDown}
                className="p-2 rounded-lg hover:bg-muted transition-all active:scale-90 disabled:opacity-30 disabled:cursor-not-allowed"
                aria-label="Mover para baixo"
              >
                <ArrowDown size={16} className="text-muted-foreground" />
              </button>
            )}
            {canEdit && (
              <button
                onClick={() => onEdit?.(originalPonto)}
                className="p-2 rounded-lg hover:bg-muted transition-all active:scale-90"
                aria-label="Editar ponto"
              >
                <Pencil size={16} className="text-muted-foreground" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={() => onDelete?.(ponto.id)}
                className="p-2 rounded-lg hover:bg-destructive/10 transition-all active:scale-90"
                aria-label="Excluir ponto"
              >
                <Trash2 size={16} className="text-destructive/70" />
              </button>
            )}
            {canFavorite && (
              <button
                onClick={() => onToggleFavorite(ponto.id)}
                className={`p-2 rounded-lg transition-all active:scale-90 ${
                  isFavorite ? "bg-accent/15" : "hover:bg-muted"
                }`}
                aria-label={isFavorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              >
                <Heart
                  size={18}
                  className={`transition-colors ${isFavorite ? "fill-accent text-accent-strong" : "text-muted-foreground"}`}
                />
              </button>
            )}
            <button
              onClick={handleShare}
              className="p-2 rounded-lg hover:bg-muted transition-all active:scale-90"
              aria-label="Compartilhar ponto"
              title="Compartilhar"
            >
              <Share2 size={16} className="text-muted-foreground" />
            </button>
            {hasMedia && canPlay && (
              <MediaIconButton
                kind={embed.kind}
                isPlaying={isPlaying}
                onClick={() => onPlayVersion ? onPlayVersion(ponto) : onTogglePlay(ponto.id)}
              />
            )}
          </div>
        </div>

        {selection.version.title && <p className="mb-2 text-xs font-bold text-accent-strong">{selection.version.title}</p>}
        <div
          className={`relative ${onOpenFullscreen ? "cursor-zoom-in" : ""}`}
          onClick={onOpenFullscreen ? () => onOpenFullscreen(originalPonto) : undefined}
          role={onOpenFullscreen ? "button" : undefined}
          title={onOpenFullscreen ? "Abrir em tela cheia" : undefined}
        >
          <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full bg-accent/30" style={accentBarStyle} />
          <button
            onClick={(e) => { e.stopPropagation(); handleCopyLetra(); }}
            className="absolute right-1 top-1 p-1.5 rounded-lg hover:bg-muted transition-all active:scale-90 text-muted-foreground z-10"
            aria-label="Copiar letra"
            title="Copiar letra"
          >
            <Copy size={14} />
          </button>
          <LockedLetra
            key={selection.index}
            letra={ponto.letra}
            render={(t) => renderHighlighted(t, highlight)}
            className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 text-sm sm:text-base text-card-foreground/80 whitespace-pre-wrap font-[inherit] leading-relaxed pl-4 pr-10 py-1 uppercase"
          />
        </div>
        {selection.version.observacoes && <p className="mt-2 text-xs whitespace-pre-wrap text-muted-foreground">{selection.version.observacoes}</p>}
        <PointVersionNavigation versions={selection.versions} index={selection.index} change={changeVersion} />
        {ponto.slug && (
          <div className="flex justify-end mt-2">
            <Link
              to={`/ponto/${ponto.slug}`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold tracking-wider uppercase text-accent-strong hover:bg-accent/10 transition-all active:scale-95"
              aria-label={`Abrir página do ponto ${ponto.nome}`}
            >
              Abrir ponto
              <ArrowUpRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

function MediaIconButton({
  kind, isPlaying, onClick,
}: { kind: EmbedKind; isPlaying: boolean; onClick: () => void }) {
  const labelMap: Record<EmbedKind, string> = {
    youtube: "YouTube",
    spotify: "Spotify",
    tiktok: "TikTok",
    instagram: "Instagram",
    audio: "Áudio",
    none: "",
  };
  const label = labelMap[kind];

  return (
    <button
      onClick={onClick}
      aria-label={isPlaying ? `Pausar (${label})` : `Ouvir no ${label}`}
      title={isPlaying ? "Pausar" : `Ouvir no ${label}`}
      className={`p-1.5 rounded-lg transition-all active:scale-90 hover:bg-muted ${
        isPlaying ? "ring-2 ring-accent/60 bg-accent/10" : ""
      }`}
    >
      {isPlaying ? (
        <div className="w-5 h-5 rounded-md bg-accent text-accent-foreground flex items-center justify-center">
          <Pause size={12} />
        </div>
      ) : kind === "youtube" ? (
        <YoutubeGlyph size={20} />
      ) : kind === "spotify" ? (
        <SpotifyGlyph size={20} />
      ) : kind === "tiktok" ? (
        <span className="text-foreground"><TikTokGlyph size={20} /></span>
      ) : kind === "instagram" ? (
        <span aria-label="Instagram" className="inline-flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <defs><linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75"/><stop offset="0.3" stopColor="#FA7E1E"/><stop offset="0.6" stopColor="#D62976"/><stop offset="1" stopColor="#4F5BD5"/></linearGradient></defs>
            <rect x="2" y="2" width="20" height="20" rx="5.5" fill="none" stroke="url(#ig-grad)" strokeWidth="2.2"/>
            <circle cx="12" cy="12" r="4.3" fill="none" stroke="url(#ig-grad)" strokeWidth="2.2"/>
            <circle cx="17.4" cy="6.6" r="1.4" fill="url(#ig-grad)"/>
          </svg>
        </span>
      ) : (
        <div className="w-5 h-5 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
          <Volume2 size={12} />
        </div>
      )}
    </button>
  );
}

export default PontoCard;
