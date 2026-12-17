# Documentação técnica — Um pedacinho de nós

## Visão geral

Site estático de página única. Não há etapa de build, dependências, banco de dados ou servidor próprio.
Qualquer hospedagem de arquivos estáticos funciona (GitHub Pages, Netlify, Vercel, Cloudflare Pages).

- **HTML**: `index.html` (todo o conteúdo e os textos)
- **CSS**: `css/style.css` → `css/animations.css` → `css/responsive.css` (nesta ordem)
- **JS**: carregados com `defer`, sem bibliotecas: `animations.js`, `gallery.js`, `letter.js`, `music.js`, `main.js`
- **Fontes** (licença SIL Open Font License, hospedadas em `assets/fonts/`):
  EB Garamond (títulos e textos), Jost (rótulos e botões), Pinyon Script (detalhes manuscritos e assinatura).

## Caminhos

Todos os caminhos são relativos (`assets/...`, `css/...`, `js/...`, e `../assets/fonts/...` dentro do CSS).
Nenhum caminho começa com `/`, por isso o site funciona tanto na raiz de um domínio quanto em
`https://usuario.github.io/repositorio/`.

## Melhoria progressiva (o site funciona sem JavaScript)

| Classe | Quem coloca | Efeito |
|---|---|---|
| `html.no-js` → `html.js` | script embutido no `<head>` | liga as animações da abertura |
| `html.anim` | `animations.js` | esconde elementos `.reveal` até aparecerem na rolagem |
| `html.letter-ready` | `letter.js` | transforma a carta em "modal" que sai do envelope |
| `.music.music-ready` | `music.js` | mostra o botão de música |
| `body.intro-active` | `main.js` | abertura em tela cheia, rolagem travada até "Entrar" |
| `html.modal-open` | `gallery.js` / `letter.js` | trava a rolagem do fundo com visualizadores abertos |

Se um arquivo JS falhar, a parte dele simplesmente fica na versão sem animação — o conteúdo nunca fica escondido.
Sem JS: a abertura vira a primeira seção (o botão é um link para `#historia`), fotos e vídeos são links para os arquivos e a carta aparece aberta.

## Módulos JavaScript

Todos compartilham o objeto global `window.Pedacinho`.

### `animations.js`
- `initReveal()` — `IntersectionObserver` adiciona `.is-visible` aos elementos `.reveal`.
  Variações: `.reveal--page` (efeito de folha de álbum virando), `.reveal--text`, `.reveal--delay`.
- `initStoryClips()` — vídeos `.story-clip` (mudos, em loop) tocam só quando visíveis; com movimento reduzido mantêm os controles nativos.
- `Starfield` — céu em `<canvas>`: camada estática pré-renderizada (poeira de estrelas, faixa da Via Láctea com nuvens escuras) +
  até 420 estrelas animadas com profundidade (`z`), cintilação com duas frequências, halos nas mais brilhantes, estrelas cadentes e
  paralaxe na rolagem. Só anima quando a seção está na tela. Resolução limitada a 2× para economizar bateria.
- `Cascade` — corações (`♥` como texto, cor vinho/dourada) e emojis (🤍 🌹 ✨ ❤️ 💫) caindo com balanço, via Web Animations API; máximo de 34 simultâneos.
- `initFinale()` — orquestra: fotos acendem uma a uma (1,1 s de intervalo), cascata intensa por 7 s e depois uma garoa contínua enquanto a seção estiver visível.
  O botão "Ver as estrelas de novo" reinicia tudo com uma chuva de estrelas cadentes.

### `gallery.js`
- Filtros por `data-category` (`nos` / `evento`) com `aria-pressed`.
- Lightbox: navega apenas pelas fotos visíveis no filtro atual; setas, teclado (← → Esc), deslizar (e arrastar para baixo para fechar); pré-carrega vizinhas; foco preso dentro do modal.
- Player de vídeo: usa `<video controls playsinline>`; dispara `pedacinho:media-start` / `pedacinho:media-end` para a música pausar e voltar.
- Expõe `Pedacinho.modal` (`lock`, `unlock`, `trapFocus`).

### `letter.js`
Sequência: `.envelope.is-open` (aba gira 180° em X, selo some, folha sobe — tudo em CSS) → após 1,65 s a carta (`position: fixed`)
é exibida e animada com **FLIP** partindo do retângulo exato da folha dentro do envelope até o centro da tela → `.is-revealed`
faz cada parágrafo aparecer em sequência (`--i` × 0,32 s). Fechar faz o caminho inverso. Esc, clique fora e botão ✕ fecham.

### `music.js`
- `<audio id="bg-music" src="assets/audio/musica.mp3" preload="none" loop>` — nada é baixado antes de a pessoa entrar.
- `Pedacinho.music.start()` é chamado pelo clique em "Entrar" (gesto do usuário, exigido pelos navegadores).
- Volume com *fade-in* de 2,2 s; o controle deslizante é escondido onde o volume é somente leitura (iPhone/iPad).
- Preferência "música desligada" lembrada em `localStorage`.
- Arquivo ausente → estado `unavailable` e aviso discreto, sem erros.

### `main.js`
- Abertura: adiciona `body.intro-active`; no clique, `.is-leaving` (luz se expande, conteúdo some) e, ao fim, a abertura volta para o fluxo da página e a rolagem vai para `#historia` no mesmo quadro (sem "piscar").
- Links diretos (`#carta`, `#final`…) pulam a abertura.
- Navegação: destaca a seção atual e mostra uma linha de progresso de leitura.

## Animações e acessibilidade

- Todas as animações ficam em `css/animations.css`; o bloco `@media (prefers-reduced-motion: reduce)` desliga transições/animações e deixa tudo visível. O JS também consulta essa preferência (céu desenhado uma vez, sem cascata, carta sem efeito).
- Botões reais (`<button>`), rótulos `aria-label`, `aria-expanded` no envelope, `aria-modal` nos visualizadores, foco devolvido ao fechar, link "Pular para o conteúdo".
- Textos alternativos descrevem cada foto.

## Mídia — como foi preparada

- Fotos: orientação corrigida, redimensionadas (1400/1600/800/600 px), JPEG progressivo ~80%, **sem EXIF** (sem localização).
- Vídeos: HEVC/H.264 `.mov` → MP4 H.264 High/AAC, máx. 720 px de largura, 30 fps, CRF 25, `+faststart` (começa a tocar antes de baixar tudo), **sem metadados**.
- Miniaturas: quadro em 0,8 s, 540 px.
- Fotos `evento-04` a `evento-06` são quadros reais extraídos dos vídeos do evento.

## Compatibilidade

Safari iOS 15+, Chrome/Edge/Firefox atuais, Samsung Internet. Recursos usados com alternativa:
`IntersectionObserver` (sem ele, tudo aparece de imediato), Web Animations API (sem ela, a carta abre sem a expansão),
`svh` (com `vh` como reserva), `backdrop-filter` (com prefixo `-webkit-`), propriedades individuais `translate/rotate/scale` (Safari 14.1+).

### `surprise.js` (auxiliar)
Card com senha de 6 dígitos no fim da tela final. A senha **não** fica escrita no código: o site calcula o SHA-256 do que foi digitado
(`crypto.subtle`, disponível em HTTPS) e compara com o atributo `data-hash` de `#secret` no `index.html`.
Para trocar a senha, gere o hash da nova senha e substitua `data-hash`:

```bash
printf 'NOVASENHA' | sha256sum
```

Observação: é uma brincadeira, não uma proteção real. Uma senha de 6 números pode ser descoberta por tentativa
por quem olhar o código, então não use uma senha importante.
A ilustração fica em `assets/images/surpresa/gelzinho.svg`.
