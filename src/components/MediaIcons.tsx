import { useId } from "react";
// Ícones SVG oficiais YouTube, Spotify e TikTok.
// Usados nos cards de pontos para indicar a origem do áudio.

export function YoutubeGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fill="#FF0000"
        d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.5 12 3.5 12 3.5s-7.505 0-9.377.55A3.016 3.016 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136C4.495 20.5 12 20.5 12 20.5s7.505 0 9.376-.55a3.016 3.016 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814Z"
      />
      <path fill="#FFFFFF" d="M9.75 15.568V8.432L15.818 12l-6.068 3.568Z" />
    </svg>
  );
}

export function SpotifyGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1ED760" />
      <path
        fill="#000000"
        d="M17.6 16.55a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.55-1.16a.75.75 0 1 1-.33-1.46c4.57-1.04 8.5-.6 11.66 1.34.36.21.47.68.25 1.03Zm1.5-3.06a.94.94 0 0 1-1.29.31c-3.23-1.99-8.16-2.57-11.99-1.41a.94.94 0 1 1-.55-1.79c4.39-1.34 9.83-.69 13.55 1.6.44.27.58.85.28 1.29Zm.13-3.18C15.4 7.99 8.69 7.78 5.05 8.88a1.13 1.13 0 1 1-.66-2.16c4.18-1.27 11.6-1.02 15.93 1.55a1.13 1.13 0 1 1-1.16 1.94Z"
      />
    </svg>
  );
}

export function TikTokGlyph({ size = 18 }: { size?: number }) {
  // Logo TikTok oficial — sem fundo preto. Nota musical em três camadas
  // (ciano, magenta e branco/preto adaptativo) usando currentColor para o
  // glifo principal, igual aos demais ícones.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        fill="#25F4EE"
        d="M22.4 9.3v3.4a8.6 8.6 0 0 1-5.1-1.6v7.4a6.7 6.7 0 1 1-6.7-6.7c.3 0 .7 0 1 .1v3.5a3.3 3.3 0 1 0 2.3 3.1V4h3.4a5.3 5.3 0 0 0 5.1 5.3Z"
      />
      <path
        fill="#FE2C55"
        d="M24 10.7v3.4a8.6 8.6 0 0 1-5.1-1.6V20a6.7 6.7 0 1 1-6.7-6.7c.3 0 .7 0 1 .1v3.5a3.3 3.3 0 1 0 2.3 3.1V5.4H19a5.3 5.3 0 0 0 5 5.3Z"
      />
      <path
        fill="currentColor"
        d="M23.2 10v3.4a8.6 8.6 0 0 1-5.1-1.6v7.4a6.7 6.7 0 1 1-6.7-6.7c.3 0 .7 0 1 .1v3.5a3.3 3.3 0 1 0 2.3 3.1V4.7h3.4A5.3 5.3 0 0 0 23.2 10Z"
      />
    </svg>
  );
}

export function InstagramGlyph({ size = 18 }: { size?: number }) {
  // Glifo do Instagram com gradiente oficial, desenhado dentro da mesma área
  // visual dos demais ícones (margem de 3px no viewBox 24) para não parecer maior.
  const gid = `ig-grad-${useId().replace(/:/g, "")}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FEDA75" />
          <stop offset="0.3" stopColor="#FA7E1E" />
          <stop offset="0.6" stopColor="#D62976" />
          <stop offset="1" stopColor="#4F5BD5" />
        </linearGradient>
      </defs>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.8" fill="none" stroke={`url(#${gid})`} strokeWidth="1.9" />
      <circle cx="12" cy="12" r="3.7" fill="none" stroke={`url(#${gid})`} strokeWidth="1.9" />
      <circle cx="16.7" cy="7.3" r="1.1" fill={`url(#${gid})`} />
    </svg>
  );
}
