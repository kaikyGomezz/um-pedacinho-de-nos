# Instruções de publicação — GitHub Pages

Este guia serve tanto para uma pessoa quanto para o agente que fará o envio ao GitHub (Muse).

## Antes de publicar — checklist

- [ ] Adicionar a música em `assets/audio/musica.mp3` (opcional — o site funciona sem ela).
- [ ] Conferir a ordem dos momentos em "Nossa história" (ver README → *Lista de arquivos para substituir*).
- [ ] Abrir localmente (`python3 -m http.server 8000`) e clicar em tudo uma vez.
- [ ] Garantir que nenhum arquivo passa de 100 MB (`find . -size +90M`).
- [ ] Não há senhas, tokens nem credenciais no projeto (não há nenhum; não adicione).

## Opção A — pelo site do GitHub (sem linha de comando)

1. Entre em <https://github.com/new>.
2. Nome do repositório: `um-pedacinho-de-nos` → **Public** → *Create repository*.
3. Na página do repositório: **Add file → Upload files**.
4. Arraste **o conteúdo** da pasta `um-pedacinho-de-nos` (não a pasta em si): `index.html`, `README.md`, `.gitignore`, `.nojekyll`, `assets/`, `css/`, `js/`, `docs/`.
   > Arquivos que começam com ponto podem ficar ocultos no seu computador. No Mac, `Cmd + Shift + .` mostra os ocultos. O `.nojekyll` é recomendado, mas o site funciona sem ele.
5. *Commit changes*.
6. **Settings → Pages**.
   - *Build and deployment → Source*: **Deploy from a branch**
   - *Branch*: **main** e pasta **/(root)** → **Save**
7. Aguarde 1–2 minutos e recarregue a página de Settings → Pages. Aparece:
   **"Your site is live at `https://SEU-USUARIO.github.io/um-pedacinho-de-nos/`"**.

## Opção B — linha de comando (git)

```bash
cd um-pedacinho-de-nos
git init
git add .
git commit -m "Um pedacinho de nós: site completo"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/um-pedacinho-de-nos.git
git push -u origin main
```

Depois, ative o Pages como no passo 6 da opção A. Ou, com a GitHub CLI:

```bash
gh repo create um-pedacinho-de-nos --public --source=. --push
gh api -X POST repos/SEU-USUARIO/um-pedacinho-de-nos/pages -f "source[branch]=main" -f "source[path]=/"
```

## Atualizar o site depois

Qualquer novo commit na branch `main` republica o site automaticamente (1–2 minutos).
Pelo site do GitHub: abra a pasta, **Add file → Upload files**, envie o arquivo com o mesmo nome e faça o commit.
Se o celular continuar mostrando a versão antiga, recarregue a página (ou abra em aba anônima) — é cache.

## Endereço

- Padrão: `https://SEU-USUARIO.github.io/um-pedacinho-de-nos/`
- O link é permanente enquanto o repositório existir e o Pages estiver ativo.
- Domínio próprio (opcional): Settings → Pages → *Custom domain*. O site já usa caminhos relativos, então funciona sem mudanças.
- Se o repositório se chamar `SEU-USUARIO.github.io`, o site fica na raiz: `https://SEU-USUARIO.github.io/`.

## Privacidade (importante)

- No plano gratuito, o GitHub Pages exige repositório **público**: as fotos e vídeos ficam acessíveis para quem tiver o link ou abrir o repositório.
- O site inclui `<meta name="robots" content="noindex, nofollow">` para pedir que buscadores não o indexem, mas isso não é uma proteção de acesso.
- Os metadados de localização (GPS) foram removidos das fotos e vídeos.
- Alternativas mais reservadas:
  - **GitHub Pro/Team/Enterprise**: permite Pages a partir de repositório privado (o site em si continua acessível por link, exceto no Enterprise com controle de acesso).
  - **Netlify / Cloudflare Pages / Vercel**: o repositório pode ser privado; o site fica acessível só por link (Netlify e Cloudflare também oferecem proteção por senha em alguns planos).

## Problemas comuns

| Sintoma | Causa provável | Solução |
|---|---|---|
| Página 404 no link | Pages ainda publicando ou branch/pasta errada | Aguarde 2 min; confira Settings → Pages (`main` / `root`) |
| Site sem estilo | Pasta enviada "dentro de outra pasta" | O `index.html` precisa estar na raiz do repositório |
| Vídeo não toca no Chrome | Arquivo `.mov`/HEVC | Converta para MP4 H.264 (ver README) |
| Vídeo não toca no iPhone | Arquivo grande demais ou codec incomum | Use o comando de conversão do README |
| Música não toca | Arquivo ausente ou nome diferente | Deve ser exatamente `assets/audio/musica.mp3` |
| Foto não aparece | Diferença de maiúsculas/minúsculas no nome (`.JPG` × `.jpg`) | O GitHub Pages diferencia; use o nome exato |
