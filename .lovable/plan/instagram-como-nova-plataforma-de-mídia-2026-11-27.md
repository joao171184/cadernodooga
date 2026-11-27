# Instagram como nova plataforma de mídia

## O que muda para você
- No formulário de ponto/versão, o campo de link passa a aceitar também posts e Reels públicos do Instagram (`instagram.com/reel/ID` ou `/p/ID`).
- Links inválidos (perfil, Story, outros sites, HTML, downloaders) mostram: "Insira o link público de um post ou Reel do Instagram."
- No site, o Reel aparece incorporado oficialmente dentro do mesmo quadro dos outros players, com carregando, e, se falhar: "Este conteúdo do Instagram não está disponível no momento." + botão "Abrir no Instagram".
- Cada versão do ponto pode ter sua própria mídia; ao trocar de versão, o embed anterior some e o novo carrega.
- YouTube, Spotify e TikTok continuam iguais.

## Banco de dados
Nenhuma alteração. A mídia já fica num único campo de link por ponto (`audio`) e por versão (`video_url`), e a plataforma é detectada pelo próprio link — igual hoje para YouTube/Spotify/TikTok. Nenhum dado existente é tocado.

## Detalhes técnicos
- `src/lib/embed.ts`: novo `kind: "instagram"`; aceita só `https` em `instagram.com`/`www.instagram.com`, caminho `/reel/ID`, `/reels/ID` ou `/p/ID` (opcional `/{usuario}/` antes); normaliza para `https://www.instagram.com/{p|reel}/ID/` descartando query/hash. Rejeita stories, perfis, outros hosts e esquemas.
- `src/lib/pontoValidation.ts`: link com host do Instagram que não normaliza retorna a mensagem acima; o salvamento grava só a URL normalizada.
- Novo `src/components/InstagramEmbed.tsx`: `<blockquote class="instagram-media" data-instgrm-permalink data-instgrm-version="14">` montado só quando visível (IntersectionObserver); loader único e memorizado de `https://www.instagram.com/embed.js`; chama `window.instgrm.Embeds.process()`; timeout (~10 s) sem iframe ou erro do script/offline mostra o fallback com link `target="_blank" rel="noopener noreferrer"`; `key` pela URL para desmontar ao trocar versão; `aria-label`, `role="status"` nos estados; largura `max-w-full`, sem rolagem horizontal.
- `src/components/MediaPlayer.tsx` (e ícones de mídia em `PontoCard`/`PontoFullscreen`/`PontoPage`): ramo `instagram` usando o componente acima e ícone do Instagram; plataforma vazia/desconhecida segue mostrando a letra.
- `PointVersionsEditor.tsx`: rótulo "Link do YouTube, Spotify, TikTok ou Instagram (opcional)".
- Testes em `src/lib/embed.test.ts`: reel, post, com parâmetros, perfil, story, outro domínio, `javascript:`, HTML colado, e regressão de YouTube/Spotify/TikTok.
- Verificação no navegador como visitante e admin, celular e computador, troca de versões.

## Observação
Validação no servidor exigiria mudar a função de salvamento no banco; como você pediu para não alterar o backend, a validação fica no app (o embed também só renderiza links que passam no filtro, então um link ruim nunca vira player). Posso adicionar a checagem no banco se quiser.
