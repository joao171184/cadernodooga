import { describe, it, expect } from "vitest";
import { getEmbedInfo } from "./embed";

describe("getEmbedInfo", () => {
  it("aceita URLs legítimas", () => {
    expect(getEmbedInfo("https://youtu.be/dQw4w9WgXcQ")).toMatchObject({
      kind: "youtube",
      src: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0",
    });
    expect(getEmbedInfo("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10").kind).toBe("youtube");
    expect(getEmbedInfo("https://www.youtube.com/shorts/abcdefGHIJ").kind).toBe("youtube");
    expect(getEmbedInfo("https://open.spotify.com/intl-pt/track/4uLU6hMCjMI75M1A2tKUQC")).toMatchObject({
      kind: "spotify",
      src: "https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC",
    });
    expect(getEmbedInfo("https://www.tiktok.com/@user.name/video/7234567890123456789")).toMatchObject({
      kind: "tiktok",
      src: "https://www.tiktok.com/player/v1/7234567890123456789?autoplay=1&music_info=1&description=1&rel=0",
      externalUrl: "https://www.tiktok.com/@user.name/video/7234567890123456789",
    });
    expect(getEmbedInfo("https://vm.tiktok.com/ZMabc123/")).toMatchObject({
      kind: "tiktok",
      src: "",
      externalUrl: "https://vm.tiktok.com/ZMabc123/",
    });
    expect(getEmbedInfo("https://cdn.example.com/pontos/ogum.mp3")).toMatchObject({
      kind: "audio",
      src: "https://cdn.example.com/pontos/ogum.mp3",
    });
  });

  it.each([
    "javascript:alert(1)//tiktok.com/video/1",
    "javascript:alert(1)//vm.tiktok.com/x",
    "JaVaScRiPt:alert(document.cookie)//youtu.be/dQw4w9WgXcQ",
    "data:text/html,<script>alert(1)</script>//tiktok.com/video/1",
    "vbscript:msgbox(1)//vm.tiktok.com/",
    "http://www.tiktok.com/@u/video/123",
    "http://cdn.example.com/a.mp3",
    "https://evil-tiktok.com/@u/video/123",
    "https://tiktok.com.evil.com/@u/video/123",
    "https://evil.com/?u=https://vm.tiktok.com/abc",
    "https://evil.com/youtu.be/dQw4w9WgXcQ",
    "https://user:pass@www.tiktok.com/@u/video/123",
    "audio/../../etc/passwd.mp3",
    "//www.tiktok.com/@u/video/123",
  ])("rejeita %s", (input) => {
    const info = getEmbedInfo(input);
    expect(info.kind).toBe("none");
    expect(info.externalUrl).toBeUndefined();
  });

  it("nunca devolve externalUrl fora de https", () => {
    const inputs = [
      "https://www.tiktok.com/@u/video/123",
      "https://vt.tiktok.com/abc",
      " https://vm.tiktok.com/abc ",
    ];
    for (const i of inputs) {
      const ext = getEmbedInfo(i).externalUrl;
      expect(ext?.startsWith("https://")).toBe(true);
    }
  });
});

import { normalizeInstagramUrl as ig, normalizeMediaUrl } from "./embed";
import { validatePontoFields, INSTAGRAM_INVALID_MESSAGE } from "./pontoValidation";
import { getEmbedInfo as gi } from "./embed";
import { describe as d2, it as i2, expect as e2 } from "vitest";

d2("instagram", () => {
  i2("aceita reel e post e normaliza", () => {
    e2(ig("https://www.instagram.com/reel/ABC123xyz/?igsh=foo")).toBe("https://www.instagram.com/reel/ABC123xyz/");
    e2(ig("https://instagram.com/p/Cxyz_12-3")).toBe("https://www.instagram.com/p/Cxyz_12-3/");
    e2(ig("https://www.instagram.com/reels/ABC123xyz/")).toBe("https://www.instagram.com/reel/ABC123xyz/");
    e2(gi("https://www.instagram.com/reel/ABC123xyz/").kind).toBe("instagram");
    e2(normalizeMediaUrl(" https://instagram.com/p/ABCDE?x=1 ")).toBe("https://www.instagram.com/p/ABCDE/");
  });
  i2("rejeita perfil, story, outros domínios e esquemas", () => {
    for (const u of [
      "https://www.instagram.com/cadernodo_oga/",
      "https://www.instagram.com/stories/user/123456/",
      "http://www.instagram.com/reel/ABC123/",
      "https://evil.com/reel/ABC123/",
      "https://instagram.com.evil.com/reel/ABC123/",
      "javascript:alert(1)",
      '<blockquote class="instagram-media"></blockquote>',
    ]) e2(ig(u)).toBeNull();
    e2(validatePontoFields({ nome: "a", letra: "", puxador: "", audio: "https://www.instagram.com/stories/x/1/" })).toBe(INSTAGRAM_INVALID_MESSAGE);
  });
  i2("mantém outros players", () => {
    e2(gi("https://youtu.be/dQw4w9WgXcQ").kind).toBe("youtube");
    e2(gi("https://open.spotify.com/track/abc123").kind).toBe("spotify");
    e2(gi("https://www.tiktok.com/@a/video/123").kind).toBe("tiktok");
  });
});
