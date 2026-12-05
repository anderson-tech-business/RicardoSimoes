# Design System — Ricardo Simões Cabeleireiros (demo)

Mobile-first: os estilos-base valem para telas a partir de 320px; os ajustes maiores entram só com `min-width`
(401px, 560px, 768px, 1024px, 1280px). Nenhuma regra usa `max-width` em media query.

## Tokens (`src/styles.css`, `:root`)

| Categoria | Tokens |
|---|---|
| Cores de marca | `--bg` #FAF8F5 · `--ink` #1C1917 · `--gold` #B8955A · `--gold-dark` #7A5A26 (texto/botão, AA) · `--card` #FFF |
| Neutras | `--bg-alt`, `--ink-2`, `--muted`, `--line`, `--line-2`, `--disabled` |
| Estados | `--ink-hover`, `--gold-hover`, `--wa`/`--wa-hover`, `--green(-soft)`, `--red(-soft)`, `--gold-soft`, `--gold-line` |
| Fundo escuro | `--on-dark`, `--on-dark-muted`, `--on-dark-faint`, `--line-dark`, `--line-dark-2` |
| Tipografia | `--serif` Playfair Display (títulos, números com `lining-nums`) · `--sans` Plus Jakarta Sans (texto) |
| Espaçamento | `--space-1…8` (4, 8, 12, 16, 24, 32, 48, 72) · `--gutter` 16 → 20 → 32px |
| Raios | `--radius` 16px · `--radius-sm` 10px · pílulas 999px |
| Sombras | `--shadow` (cartões) · `--shadow-lg` (destaques) |
| Movimento | `--ease-out` · `--dur-fast` 200ms · `--dur-base` 400ms · `--dur-slow` 600ms |
| Altura de seção | `--section-h`: `100vh`, trocado por `100svh` quando suportado |

Todas as cores hexadecimais ficam só em `:root`; o resto do CSS usa `var(--…)`.

## Seções
`.hero`, `.section` e `.dashboard` têm `min-height: var(--section-h)` (o topo desconta a altura do menu)
e centralizam o conteúdo na vertical. Quando o conteúdo passa de uma tela (comum no celular), a seção cresce.

## Componentes

| Componente | Variantes | Estados |
|---|---|---|
| `.btn` | `-dark` (principal), `-outline`, `-ghost`, `-gold`, `-whatsapp`; tamanhos `-xs/-sm/-lg`, `-block` | hover (sobe 1px), foco visível, desabilitado |
| `.chip` / `.tab` / `.segmented` | ativo/inativo | `aria-selected` / `aria-pressed` |
| `.slot`, `.day`, `.block-slot` | livre, selecionado, indisponível, lotado, bloqueado | desabilitado quando passado/ocupado |
| `.badge` | confirmado, concluído, cancelado, novo | pop ao mudar |
| Cartões | `.service-card`, `.review-card`, `.kpi`, `.panel`, `.hero-card` | hover sobe 2px (só com mouse) |
| Mídia | `AutoVideo` (mudo, loop, pausa fora da tela, não toca com movimento reduzido), `.gallery`, `.service-cover` | — |
| Navegação | `.navbar` (desfoque ao rolar), `.mode-switch`, `.mobile-bar` (some sobre o formulário) | — |

## Acessibilidade
Contraste AA verificado em todo o texto; áreas de toque ≥ 44px; `prefers-reduced-motion` desliga animações e vídeos.

## Mídia
Fotos e vídeos são ilustrativos (Unsplash, licença Unsplash), em `public/media`, em WebP 640/1200px com `srcset`.
Os dois vídeos (≈0,7 MB cada) foram montados a partir dessas fotos, com zoom lento e transição suave.
Troque pelos trabalhos reais do salão mantendo os mesmos nomes de arquivo.
