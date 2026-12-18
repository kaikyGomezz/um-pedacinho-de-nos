# Um pedacinho de nós

Site romântico, estático e responsivo que conta, em forma de álbum, os três dias que passamos juntos.
Feito só com **HTML, CSS e JavaScript**, sem banco de dados, sem servidor próprio e sem bibliotecas externas.
Está pronto para ser publicado no **GitHub Pages**.

> Assinatura da carta: **Com carinho, Kaiky.**

---

## Sumário

1. [O que tem no site](#o-que-tem-no-site)
2. [Estrutura de pastas](#estrutura-de-pastas)
3. [Como abrir no computador](#como-abrir-no-computador)
4. [Como editar textos](#como-editar-textos)
5. [Como trocar ou adicionar fotos](#como-trocar-ou-adicionar-fotos)
6. [Como trocar ou adicionar vídeos](#como-trocar-ou-adicionar-vídeos)
7. [Como adicionar a música](#como-adicionar-a-música)
8. [Lista de arquivos para substituir](#lista-de-arquivos-para-substituir)
9. [Publicação no GitHub Pages](#publicação-no-github-pages)
10. [Compatibilidade e testes realizados](#compatibilidade-e-testes-realizados)

---

## O que tem no site

| Seção | O que faz |
|---|---|
| **Abertura** | Fundo champanhe, pétala de rosa atravessando a tela, título surgindo aos poucos, luz que "acende" e botão "Entrar na nossa história" com transição suave. |
| **Nossa história** | Subtítulo "Três dias que ficaram na minha memória." Fotos e textos em ordem cronológica, divididos em *Primeiro, Segundo e Terceiro dia* (sem datas), entrando como páginas de um álbum ao rolar. |
| **Cantinho das fotos** | Galeria em estilo polaroid com filtros (Todas / Nós dois), ampliação ao clicar e navegação por setas, teclado ou deslizando o dedo. |
| **Em movimento** | Miniaturas dos vídeos que começam a tocar sozinhas, sem som, quando aparecem na tela; ao tocar, o vídeo abre em um player com controles nativos. A música pausa sozinha enquanto o vídeo toca. |
| **Uma carta para você** | Envelope fechado com selo de cera. Ao tocar: a aba abre, a folha sai do envelope, se expande na tela e o texto aparece aos poucos. |
| **Nosso céu (final)** | Céu noturno realista em canvas: milhares de estrelas com profundidade, Via Láctea, estrelas piscando em intensidades diferentes e estrelas cadentes. As fotos surgem uma a uma e corações/emojis caem em cascata, delicadamente. |
| **Vídeo de encerramento** | Antes do recado final: vídeo em moldura de cinema, sem som, que toca sozinho; clareia no começo e escurece no fim como encerramento de filme, fica um instante no preto com "K & J" e recomeça. Não é interativo: não dá pra clicar nem pausar (`assets/videos/video-08.mp4`). |
| **Mensagem de voz** | Depois do céu: "Aperta aqui pra me ouvir", player com a forma de onda do áudio (`assets/audio/mensagem.m4a`). A música pausa enquanto a mensagem toca. |
| **Surpresa com senha** | No fim do céu: card "Clique aqui para dar uma risadinha". Pede a senha do celular do Kaiky (6 dígitos), com a dica escrita no card (depois de 2 erros, aparece uma dica extra); ao acertar, mostra o gelzinho (ilustração sem marca), a frase e flocos de neve caindo. |
| **Música** | Botão redondo no canto inferior direito (ícone de nota) para tocar/pausar e controle de volume. Começa após o clique em "Entrar". |

Detalhes de qualidade:

- **Sem JavaScript**, todo o conteúdo continua visível (a carta aparece aberta, as fotos e vídeos viram links).
- **Movimento reduzido** (ajuste de acessibilidade do iPhone/Android/computador) é respeitado: as animações longas são desligadas e tudo aparece pronto.
- Todos os caminhos são **relativos**, então o site funciona em `https://usuario.github.io/nome-do-repositorio/`.
- As fotos foram **otimizadas** e tiveram os **metadados removidos** (inclusive localização GPS).
- Os vídeos foram convertidos de `.mov`/HEVC para **MP4 H.264**, formato que toca no Safari do iPhone e no Chrome.

---

## Estrutura de pastas

```
um-pedacinho-de-nos/
├── index.html                  ← estrutura do site (textos ficam aqui)
├── README.md
├── .gitignore
├── .nojekyll                   ← faz o GitHub Pages servir os arquivos sem processar
├── assets/
│   ├── images/
│   │   ├── nossa-historia/     ← momento-01.jpg … momento-08.jpg
│   │   ├── galeria/            ← nos-01.jpg … nos-05.jpg
│   │   ├── evento-carros/      ← evento-01.jpg … evento-05.jpg
│   │   ├── carta/              ← carta-foto.jpg
│   │   └── final/              ← final-01.jpg … final-06.jpg
│   ├── videos/
│   │   ├── video-01.mp4 … video-07.mp4
│   │   └── posters/            ← miniaturas video-01.jpg … video-07.jpg
│   ├── audio/
│   │   ├── LEIA-ME.md
│   │   └── musica.mp3          ← (você adiciona)
│   ├── icons/                  ← favicon.svg e apple-touch-icon.png
│   └── fonts/                  ← fontes hospedadas no próprio site
├── css/
│   ├── style.css               ← estilos gerais e cores
│   ├── animations.css          ← animações e transições
│   └── responsive.css          ← celular, tablet e computador
├── js/
│   ├── main.js                 ← abertura, navegação, início da música
│   ├── surprise.js             ← card com senha no fim do site
│   ├── gallery.js              ← galeria, visualizador de fotos e player de vídeos
│   ├── letter.js               ← envelope e carta
│   ├── music.js                ← música de fundo
│   └── animations.js           ← revelação ao rolar, céu estrelado, cascata
└── docs/
    ├── estrutura.md            ← documentação técnica
    └── instrucoes-de-publicacao.md
```

Mais detalhes técnicos em [`docs/estrutura.md`](docs/estrutura.md).

---

## Como abrir no computador

O site é estático. Você pode simplesmente dar dois cliques no `index.html`,
mas o ideal é usar um servidor local (os vídeos e a música se comportam melhor assim):

```bash
# dentro da pasta um-pedacinho-de-nos
python3 -m http.server 8000
# abra http://localhost:8000 no navegador
```

Ou, no VS Code, use a extensão **Live Server** → botão direito no `index.html` → *Open with Live Server*.

Para testar no celular na mesma rede Wi-Fi: rode o comando acima e abra `http://IP-DO-COMPUTADOR:8000` no celular.

---

## Como editar textos

Todos os textos estão no `index.html`, em português, organizados por comentários:

- **Frase da abertura**: procure `intro__phrase`.
- **Textos de cada momento da história**: procure `moment__label` (título manuscrito) e o parágrafo logo abaixo.
- **Legendas das polaroids**: atributo `data-caption` (texto do visualizador) e `polaroid__caption` (texto escrito na polaroid).
- **Títulos dos vídeos**: atributo `data-title` e o `<strong>` dentro de `video-card__meta` (a duração fica no `<span>` ao lado).
- **Carta**: dentro de `<div class="letter__body">`. Cada `<p>` é um parágrafo e aparece em sequência.
  A assinatura está em `<p class="letter__signature">Com carinho, Kaiky.</p>` — não altere a grafia.
- **Tela final**: procure `finale__title`, `finale__text` e `finale__closing`.

---

## Como trocar ou adicionar fotos

### Trocar uma foto (mais simples)
Substitua o arquivo **mantendo exatamente o mesmo nome** (por exemplo, `assets/images/galeria/nos-03.jpg`).
Pronto: não precisa mexer no código. Atualize também o texto alternativo (`alt`) no `index.html` se a cena mudar.

### Recomendações para as fotos
- Formato **JPG**; lado maior com **1600 px** (galeria) ou **1400 px** (história) e **800 px** (final).
- Qualidade ~80% (cada foto deve ficar entre 100 e 400 KB).
- Fotos de iPhone em **HEIC** precisam ser convertidas para JPG (no iPhone: *Ajustes → Câmera → Formatos → Mais Compatível*, ou exporte pelo app Fotos).
- Ferramentas gratuitas para reduzir: [Squoosh](https://squoosh.app) ou o próprio app Fotos/Prévia.

### Adicionar uma foto nova na galeria
Copie um bloco `<li class="polaroid reveal" …>…</li>` dentro de `<ul class="gallery__grid">`, e ajuste:

```html
<li class="polaroid reveal" data-category="nos">            <!-- "nos" ou "evento" -->
  <a href="assets/images/galeria/nos-06.jpg" data-caption="Legenda no visualizador">
    <img src="assets/images/galeria/nos-06.jpg" width="1600" height="1200" loading="lazy" decoding="async" alt="Descrição da foto">
    <span class="polaroid__caption">legenda na polaroid</span>
  </a>
</li>
```

`width` e `height` devem ser as dimensões reais da imagem (servem para evitar "pulos" no carregamento).
O visualizador e os filtros reconhecem a nova foto automaticamente.

### Adicionar um momento na história
Copie um bloco `<article class="moment moment--left">…</article>` (ou `moment--right`, para alternar o lado)
e coloque-o na posição cronológica correta, dentro do dia certo (`<div class="story__day">`).

### Fotos da tela final
São as 6 imagens de `assets/images/final/`. Para adicionar mais, copie uma linha `<li class="star-photo">…</li>`.

---

## Como trocar ou adicionar vídeos

### Trocar
Substitua `assets/videos/video-0X.mp4` mantendo o nome, e troque a miniatura correspondente em
`assets/videos/posters/video-0X.jpg` (uma imagem de um quadro do vídeo, ~540 px de largura).

### Formato obrigatório
Para funcionar no iPhone **e** no Chrome: **MP4 com vídeo H.264 e áudio AAC**.
Vídeos `.mov` do iPhone normalmente são HEVC e **não tocam no Chrome** — converta antes. Com o [FFmpeg](https://ffmpeg.org):

```bash
ffmpeg -i ORIGINAL.mov -map_metadata -1 \
  -vf "scale='min(720,iw)':-2,fps=30,format=yuv420p" \
  -c:v libx264 -profile:v high -crf 25 -preset slow \
  -c:a aac -b:a 128k -movflags +faststart video-08.mp4

# miniatura (quadro no segundo 0,8)
ffmpeg -ss 0.8 -i video-08.mp4 -frames:v 1 -vf scale=540:-2 -q:v 4 posters/video-08.jpg
```

Sem FFmpeg, o app gratuito [HandBrake](https://handbrake.fr) faz o mesmo (preset *Fast 720p30*).

> O GitHub recusa arquivos acima de **100 MB** e recomenda manter o repositório abaixo de 1 GB.
> Os vídeos atuais somam cerca de 16 MB.

### Adicionar um vídeo
Copie um bloco `<li class="video-card reveal">…</li>` dentro de `<ul class="videos__grid">` e ajuste o `href`,
a miniatura, `data-title`, o título e a duração.

---

## Como adicionar a música

1. Escolha a música e salve como **`musica.mp3`** (128–192 kbps).
2. Coloque em **`assets/audio/musica.mp3`**.

Ela começa (com volume subindo suavemente) quando a pessoa toca em "Entrar na nossa história", toca em loop,
e pode ser pausada no botão com o ícone de nota. Navegadores **não permitem** música tocando sozinha antes de um toque — por isso ela espera essa primeira interação.

No iPhone o volume é controlado pelos botões do aparelho (o Safari não deixa sites mudarem o volume), então o controle deslizante aparece só no computador e no Android.

Enquanto o arquivo não existir, o site funciona normalmente: o botão fica apagado e mostra um aviso discreto se for tocado.

Para usar outro nome ou formato, altere o `src` de `<audio id="bg-music" …>` no `index.html`.

---

## Lista de arquivos para substituir

Todas as mídias abaixo **já são as fotos e vídeos reais enviados**, otimizados.
Substitua apenas se quiser outra versão (por exemplo, a foto original em maior qualidade) — sempre mantendo o nome.

| Arquivo | Onde aparece | Conteúdo atual |
|---|---|---|
| `assets/audio/musica.mp3` | Música de fundo | "You & Me" (Disclosure, Flume remix) |
| `assets/videos/video-08.mp4` | Vídeo de encerramento (céu final) | Vídeo do fim do fim de semana (32 s) |
| `assets/audio/mensagem.m4a` | Mensagem de voz no final | Áudio do Kaiky (25 s) |
| `assets/images/nossa-historia/momento-01.jpg` | História · 1º dia | Espelho (1) |
| `assets/images/nossa-historia/momento-02.jpg` | História · 1º dia | Espelho (2) |
| `assets/images/nossa-historia/momento-03.jpg` | História · 1º dia | Painel do carro com chuva (esperando ela entrar, a caminho do evento) |
| `assets/images/nossa-historia/momento-04.jpg` | História · 1º dia | Selfie no evento (parede rosada) |
| `assets/images/nossa-historia/momento-05.jpg` | História · 1º dia | Ela de boné, globos espelhados |
| `video-03`, `05`, `06`, `04`, `07` | História · 1º dia (fita de vídeos do evento) | Vídeos do evento de carros |
| `assets/images/nossa-historia/momento-06.jpg` | História · 2º dia | Manhã na cama |
| `assets/videos/video-02.mp4` | História · 2º dia | Chegando com água e docinho |
| `assets/images/nossa-historia/momento-07.jpg` | História · 2º dia | Deitados e abraçados, pela manhã |
| `assets/videos/video-01.mp4` | História · 3º dia | Deitado no ombro dela |
| `assets/images/nossa-historia/momento-08.jpg` | História · 3º dia (última) | Selfie no carro |
| `assets/images/galeria/nos-01.jpg` … `nos-05.jpg` | Galeria · Nós dois | Carro, cama (manhã, abraçados), cama (manhã), espelho 1, espelho 2 (exibidas em ordem cronológica) |
| `assets/images/evento-carros/evento-01.jpg` … `evento-03.jpg` | Galeria · Evento | Painel com chuva, selfie no evento, boné e globos |
| `assets/images/evento-carros/evento-04.jpg` e `evento-05.jpg` | Galeria · Evento | Quadros extraídos dos vídeos do evento (ela na arquibancada, a pista) |
| `assets/images/carta/carta-foto.jpg` | Polaroid no fim da carta | Selfie no carro |
| `assets/images/final/final-01.jpg` … `final-06.jpg` | Céu estrelado | Espelho, evento, boné, manhã, luz baixa, carro |
| `assets/videos/video-01.mp4` … `video-07.mp4` | Seção de vídeos | Os vídeos enviados |
| `assets/videos/posters/video-01.jpg` … `video-07.jpg` | Miniaturas dos vídeos | Quadros dos próprios vídeos |

> **Ordem cronológica confirmada por você:**
> 1º dia: espelho → a caminho (chuva) → evento (selfie, boné, vídeos do evento) ·
> 2º dia: manhã na cama → água e comida → noite com luz baixa ·
> 3º dia: deitado no ombro → selfie no carro (a última).
> Para mudar, mova os blocos `<article class="moment">` no `index.html`.

---

## Publicação no GitHub Pages

Resumo (passo a passo completo em [`docs/instrucoes-de-publicacao.md`](docs/instrucoes-de-publicacao.md)):

1. Crie um repositório (ex.: `um-pedacinho-de-nos`) e envie **o conteúdo desta pasta** para a raiz dele
   (o `index.html` precisa ficar na raiz do repositório).
2. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Em 1–2 minutos o site fica disponível em `https://SEU-USUARIO.github.io/um-pedacinho-de-nos/` — um link permanente.

> ⚠️ **Privacidade:** no plano gratuito, sites do GitHub Pages são **públicos** para quem tiver o link
> (o repositório também precisa ser público). O site tem `noindex` para não aparecer no Google,
> mas qualquer pessoa com o link consegue abrir. Veja as alternativas no guia de publicação.

---

## Compatibilidade e testes realizados

Testado automaticamente (Chromium/Playwright) em tela de computador (1440×900) e em emulação de iPhone 13,
servindo o site em um **subcaminho** (`/um-pedacinho-de-nos/`), como no GitHub Pages:

- ✅ Abertura → transição → "Nossa história" (rolagem e foco corretos)
- ✅ Fotos e textos surgem ao rolar, na ordem
- ✅ Filtros da galeria, visualizador (abrir, próxima/anterior, contador, Esc), deslizar no celular
- ✅ Player de vídeo abre e toca (H.264), fecha e libera o vídeo
- ✅ Envelope → aba abre → folha sai → expande → texto aparece; fechar volta ao envelope
- ✅ Assinatura exata: "Com carinho, Kaiky."
- ✅ Céu estrelado, fotos surgindo uma a uma, cascata de corações e emojis, botão "Ver as estrelas de novo"
- ✅ Música: toca após "Entrar", pausa durante vídeos e volta depois, botão tocar/pausar (testado com um áudio temporário)
- ✅ Sem a música: botão indica indisponível sem erros na página
- ✅ JavaScript desligado: todo o conteúdo visível, carta aberta
- ✅ Movimento reduzido: tudo visível, sem animações longas
- ✅ Link direto para uma seção (ex.: `…/#carta`) pula a abertura
- ✅ Nenhum erro de JavaScript; nenhum arquivo faltando (exceto `musica.mp3`, ainda não adicionado)

Recomendado antes de enviar o link: abrir no **iPhone real (Safari)** uma vez, com o som ligado, para conferir o volume da música.
