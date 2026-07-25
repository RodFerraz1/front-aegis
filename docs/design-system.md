# AEGIS — Design System

Especificação visual e de implementação da interface. Tudo aqui é normativo:
se uma tela precisar fugir de algo definido neste documento, a exceção vira uma
linha nova aqui antes de virar código.

Complementa [`interface-escrita.md`](interface-escrita.md), que descreve *quais*
telas existem. Este documento descreve *como* elas se parecem.

---

## 1. Princípios

A interface precisa transmitir **segurança, tranquilidade e confiança**. O
usuário está delegando poder financeiro a um agente autônomo — a UI é o que faz
isso parecer uma decisão calma em vez de um risco. Não é estética "crypto hype"
nem "corporate frio": é limpa, leve, espaçada e suave.

Cinco regras que resolvem a maior parte das dúvidas de design no dia a dia:

1. **Espaço em branco é o principal elemento de design.** Na dúvida entre
   adicionar um elemento ou aumentar o respiro, aumente o respiro.
2. **Calma acima de ênfase.** Nada pisca, pulsa, satura ou grita. Alertas
   comunicam por cor e posição, nunca por agressividade.
3. **O azul é pontual.** `#62AFFC` é ação e confiança — CTA, link, ícone ativo,
   hover, foco. Nunca um bloco grande de fundo.
4. **Dado técnico é dado técnico.** Hash, endereço, valor e ID sempre em
   monoespaçada. Isso separa visualmente "o que a máquina produziu" de "o que a
   interface está dizendo" — e é parte de parecer auditável.
5. **Densidade baixa por padrão.** Preferir menos informação por tela, com
   detalhe acessível a um clique, a empilhar tudo de uma vez.

### 1.1 O que tirar de cada referência

| Referência | O que adotamos |
|---|---|
| **0G.ai** | Estrutura de protocolo sério: hierarquia clara entre seções, blocos técnicos bem delimitados, texto explicativo curto ao lado de cada conceito. |
| **The Graph** | Apresentação de dados: cards com números grandes, ícone simples, label curto; grid regular e bem distribuído; sensação de infraestrutura robusta. É o modelo direto para as seções de métricas (KPIs do dashboard). |
| **Comp.vc** | Fundo claro, formas 3D suaves como decoração, tipografia grande e amigável, espaçamento generoso entre seções, sombra leve nos cards. É o modelo para o tom geral e para a landing. |

O que **não** adotamos de nenhuma delas: gradientes escuros de fundo, glow neon,
animações de partículas, e qualquer bloco de cor saturada de largura total.

---

## 2. Identidade

### 2.1 Logo

Arquivo: [`public/logo.svg`](../public/logo.svg) — escudo em camadas, 506×416,
construído com três traços (`stroke-width: 32`, cantos arredondados).

Camadas e cores, de cima para baixo:

| Camada | Cor | Papel |
|---|---|---|
| Losango superior (silhueta do escudo) | `#62AFFC` | contorno que identifica a marca |
| Faixa intermediária | `#0F2A47` | separação; ancora o mark no texto |
| Chevron inferior | `#62AFFC` | fecha a forma |

A marca funciona diretamente sobre `#F9FBFA` — não há mais dependência de
container escuro. Com o azul carregando a silhueta externa e o navy no miolo, o
contorno reconhecível do escudo é o que aparece primeiro, e o navy amarra o mark
à tipografia `#0F2A47` ao lado. Também alinha com a regra da §3.2: o azul é
preenchimento e forma, não texto.

Regras de uso:

- Altura mínima **28px**. O traço de 32 no viewBox de 416 renderiza a ~2.2px
  nessa altura; abaixo disso o azul começa a esmaecer sobre o fundo claro e as
  camadas se fecham visualmente.
- **Abaixo de 24px** (favicon, avatar, ícone de aba) usar uma versão
  monocromática em `#0F2A47` — o azul não sustenta um traço de 1px sobre
  `#F9FBFA`. Arquivo a criar: `logo-mono.svg`.
- **Sobre fundo escuro ou navy** (footer, imagem de OG, splash), trocar o
  `#0F2A47` do miolo por `#F9FBFA` e manter o azul. Arquivo a criar quando
  surgir a necessidade: `logo-inverse.svg`. Não é bloqueio para nenhuma tela do
  escopo atual.
- Área de proteção: metade da altura do logo em todos os lados.
- Nunca rotacionar, distorcer, aplicar sombra, gradiente ou contorno.
- Nunca recolorir as camadas fora das variantes acima.
- Wordmark: "AEGIS" em Manrope ExtraBold, tracking `-0.02em`, caixa alta, em
  `#0F2A47`.

### 2.2 Cores da marca

| Token | Hex | Uso |
|---|---|---|
| `background` | `#F9FBFA` | Fundo da aplicação. Único fundo de página. |
| `surface` | `#E3EBF2` | Cards, painéis, superfícies elevadas. |
| `foreground` | `#0F2A47` | Texto principal, ícones, traço do logo. |
| `brand` | `#62AFFC` | Destaque: CTA, hover, foco, ícone ativo, gráficos. |

---

## 3. Paleta completa

As quatro cores acima são a base, mas não bastam: a interface precisa comunicar
`Allowed` / `Denied` / `Fallback` / `Pending` (ver §0.1 de
`interface-escrita.md`) e precisa de texto secundário. Os tokens abaixo são
derivados dessa base, mantidos dessaturados para não quebrar a sensação de calma.

### 3.1 Neutros

| Token | Hex | Uso | Contraste sobre `#F9FBFA` |
|---|---|---|---|
| `--color-background` | `#F9FBFA` | fundo da página | — |
| `--color-surface` | `#E3EBF2` | cards, painéis | — |
| `--color-surface-raised` | `#FFFFFF` | inputs, dropdowns, linhas de tabela sobre `surface` | — |
| `--color-border` | `#D3DFE9` | bordas de 1px, divisores | — |
| `--color-border-strong` | `#B9CBDB` | borda de input em hover, tabela | — |
| `--color-foreground` | `#0F2A47` | texto principal | **14.0:1** ✓ AAA |
| `--color-muted` | `#4A6A88` | texto secundário, labels | **5.4:1** ✓ AA |
| `--color-subtle` | `#7A93AC` | placeholder, texto desabilitado, timestamps | **3.1:1** — só ≥18px ou desabilitado |

### 3.2 Marca e ação

| Token | Hex | Uso |
|---|---|---|
| `--color-brand` | `#62AFFC` | preenchimento de botão primário, ícone ativo, série principal de gráfico, borda de foco visual |
| `--color-brand-strong` | `#1B6ACB` | **texto** em azul: links, botão terciário, anel de foco. Obrigatório onde o azul precisa ser lido |
| `--color-brand-soft` | `#E6F0FD` | fundo de estado selecionado, hover de item de lista, tint de badge informativo |

> **Regra de contraste, não negociável.** `#62AFFC` sobre `#F9FBFA` dá
> **2.2:1** — reprova até no critério de 3:1 para elementos não textuais. E
> texto branco sobre `#62AFFC` dá **2.3:1**, também reprova.
>
> Consequências práticas:
> - Link ou texto azul → use `--color-brand-strong` (`#1B6ACB`, **5.1:1** ✓).
> - Botão primário preenchido de `#62AFFC` → o rótulo é `#0F2A47`
>   (**6.3:1** ✓), **nunca** branco.
> - Ícone informativo sozinho em `#62AFFC` → só se tiver rótulo textual junto.

### 3.3 Semânticas (status)

Cada status tem um par: `*-fg` para texto/ícone e `*-soft` para o fundo do badge.

| Status | `-fg` | `-soft` | Contraste `-fg` sobre `#F9FBFA` |
|---|---|---|---|
| `success` — Allowed, Protected | `#1E7A50` | `#E4F3EC` | **5.1:1** ✓ |
| `danger` — Denied, Compromised | `#B03A32` | `#FAE9E7` | **5.8:1** ✓ |
| `warning` — Fallback, Paused, expirando | `#9A6510` | `#FBF0DC` | **4.8:1** ✓ |
| `info` — Pending, Indexing | `#1B6ACB` | `#E6F0FD` | **5.1:1** ✓ |
| `neutral` — Unprotected, Draft | `#4A6A88` | `#E3EBF2` | **5.4:1** ✓ |

Verde e vermelho estão intencionalmente puxados para o escuro e dessaturados —
um `#00FF88` de "sucesso cripto" destruiria a leitura de calma.

**Cor nunca é o único sinal.** Todo badge de status carrega ícone + texto, para
daltonismo e para leitura em preto e branco.

### 3.4 Data-viz

Sequência para gráficos, na ordem: `#62AFFC` · `#1E7A50` · `#9A6510` ·
`#7A93AC` · `#1B6ACB` · `#B03A32`. Em gráficos approved-vs-denied, sempre
`success` e `danger`, nunca a sequência genérica.

---

## 4. Tipografia

Duas famílias, ambas Google Fonts.

- **Manrope** — títulos e corpo. Geométrica, sem serifa, amigável sem perder
  seriedade. Pesos usados: 400, 500, 600, 800.
- **JetBrains Mono** — dados técnicos: hashes, endereços, valores, IDs, nonces,
  timestamps, tags, código, chaves de JSON. Pesos: 400, 500.

### 4.1 Carregamento (Next.js)

```ts
// app/layout.tsx
import { Manrope, JetBrains_Mono } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});
```

Aplicar `${manrope.variable} ${jetbrainsMono.variable}` no `<html>`. Remover as
fontes Geist do scaffold e o `font-family: Arial` do `globals.css`.

### 4.2 Escala

| Papel | Tamanho / linha | Peso | Tracking | Onde |
|---|---|---|---|---|
| `display` | 60 / 64px | 800 | −0.03em | hero da landing |
| `h1` | 40 / 48px | 800 | −0.02em | título de página |
| `h2` | 30 / 38px | 600 | −0.02em | seção |
| `h3` | 22 / 30px | 600 | −0.01em | título de card |
| `h4` | 18 / 26px | 600 | 0 | subtítulo, cabeçalho de bloco |
| `body-lg` | 18 / 30px | 400 | 0 | texto introdutório, descrições |
| `body` | 16 / 26px | 400 | 0 | padrão |
| `body-sm` | 14 / 22px | 400 | 0 | texto auxiliar, células de tabela |
| `label` | 13 / 18px | 500 | 0.01em | rótulo de formulário, header de coluna |
| `caption` | 12 / 16px | 400 | 0 | timestamp, nota de rodapé |
| `overline` | 12 / 16px | 600 | 0.08em, caixa alta | label de seção, label de KPI |
| `metric` | 40 / 44px | 800 | −0.02em | número grande dos cards de KPI |
| `mono` | 14 / 22px | 400 | 0 | hash, endereço, ID |
| `mono-sm` | 12 / 18px | 400 | 0 | hash em tabela, badge técnico |

Regras:

- Largura máxima de texto corrido: **68 caracteres** (`max-w-[65ch]`).
- Nunca justificar. Nunca caixa alta em blocos maiores que um rótulo.
- Números em tabelas e KPIs: `font-variant-numeric: tabular-nums`.
- Hash/endereço truncado sempre no formato `0x1B6a…4Cd2` (6 + 4), com botão de
  copiar ao lado e valor completo no tooltip.

---

## 5. Espaçamento, grid e layout

**Base de 4px.** Escala: 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 ·
96 · 128.

| Contexto | Valor |
|---|---|
| Padding interno de card | 24px (32px em cards de destaque) |
| Gap entre cards em grid | 20px |
| Gap entre blocos dentro de um card | 16px |
| Espaço entre seções da página | 48px |
| Espaço entre seções da landing | 96–128px |
| Padding vertical da área de conteúdo | 40px |
| Padding horizontal do container | 24px (mobile 16px) |

**Container:** largura máxima `1280px`, centralizado. Landing pode usar `1200px`
para o conteúdo com faixas decorativas sangrando.

**Shell da aplicação:** sidebar fixa de `260px` (colapsada `72px`), topbar de
`64px`, conteúdo no restante.

**Breakpoints** (Tailwind padrão): `sm 640` · `md 768` · `lg 1024` · `xl 1280` ·
`2xl 1536`. Abaixo de `lg` a sidebar vira drawer.

**Grid de métricas** (estilo The Graph): 4 colunas em `xl`, 2 em `md`, 1 em
mobile. Cada card de KPI é: `overline` (label) → `metric` (número) → variação
com seta e cor semântica. Um ícone simples no canto superior direito, 20px, em
`--color-subtle`.

---

## 6. Forma: raio, sombra e borda

### 6.1 Raio

| Token | Valor | Uso |
|---|---|---|
| `--radius-sm` | 8px | badge, tag, checkbox |
| `--radius-md` | 12px | botão, input, select |
| `--radius-lg` | 16px | card, painel, dropdown |
| `--radius-xl` | 24px | card de destaque, modal, seção da landing |
| `--radius-full` | 9999px | pill, avatar, badge de status |

### 6.2 Sombra

Sempre em tom navy translúcido — nunca preto puro, que suja o fundo claro.

```css
--shadow-sm:  0 1px 2px 0 rgba(15, 42, 71, 0.04);
--shadow-md:  0 2px 8px -2px rgba(15, 42, 71, 0.06),
              0 1px 3px -1px rgba(15, 42, 71, 0.04);
--shadow-lg:  0 8px 24px -8px rgba(15, 42, 71, 0.10),
              0 2px 6px -2px rgba(15, 42, 71, 0.05);
--shadow-xl:  0 20px 48px -16px rgba(15, 42, 71, 0.12);
```

`sm` para linhas de tabela e badges; `md` é o padrão de card; `lg` para hover de
card clicável e dropdowns; `xl` só para modal. **Nada mais forte que isso
existe.** Sem sombra interna, sem sombra colorida, sem glow.

### 6.3 Borda

`1px solid var(--color-border)`. Cards sobre `background` podem usar sombra
*ou* borda — usar os dois só quando o card for clicável e precisar de definição
extra. Divisores internos: `1px` em `--color-border`, nunca mais grosso.

---

## 7. Tokens (Tailwind v4)

Substituir o conteúdo de `app/globals.css` por:

```css
@import "tailwindcss";

@theme {
  /* Neutros */
  --color-background:     #F9FBFA;
  --color-surface:        #E3EBF2;
  --color-surface-raised: #FFFFFF;
  --color-border:         #D3DFE9;
  --color-border-strong:  #B9CBDB;
  --color-foreground:     #0F2A47;
  --color-muted:          #4A6A88;
  --color-subtle:         #7A93AC;

  /* Marca */
  --color-brand:          #62AFFC;
  --color-brand-strong:   #1B6ACB;
  --color-brand-soft:     #E6F0FD;

  /* Status */
  --color-success:        #1E7A50;
  --color-success-soft:   #E4F3EC;
  --color-danger:         #B03A32;
  --color-danger-soft:    #FAE9E7;
  --color-warning:        #9A6510;
  --color-warning-soft:   #FBF0DC;
  --color-info:           #1B6ACB;
  --color-info-soft:      #E6F0FD;

  /* Tipografia */
  --font-sans: var(--font-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-mono), ui-monospace, SFMono-Regular, monospace;

  /* Raio */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;

  /* Sombra */
  --shadow-sm: 0 1px 2px 0 rgba(15, 42, 71, 0.04);
  --shadow-md: 0 2px 8px -2px rgba(15, 42, 71, 0.06), 0 1px 3px -1px rgba(15, 42, 71, 0.04);
  --shadow-lg: 0 8px 24px -8px rgba(15, 42, 71, 0.10), 0 2px 6px -2px rgba(15, 42, 71, 0.05);
  --shadow-xl: 0 20px 48px -16px rgba(15, 42, 71, 0.12);
}

@layer base {
  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
  }
  :focus-visible {
    outline: 2px solid var(--color-brand-strong);
    outline-offset: 2px;
    border-radius: var(--radius-sm);
  }
}
```

Sem `prefers-color-scheme: dark` — ver §12.

**Cor solta em componente é bug.** Nada de `#62AFFC` ou `text-[#0F2A47]` dentro
de um `.tsx`: só `bg-brand`, `text-foreground`, `border-border` etc. Vale
adicionar uma regra de lint que barre hex literal em JSX.

---

## 8. Componentes

### 8.1 Botões

Altura padrão `40px` (`sm` 32px, `lg` 48px), padding horizontal 20px, raio
`md`, peso 600, `body-sm`.

| Variante | Repouso | Hover | Uso |
|---|---|---|---|
| **Primary** | fundo `brand`, texto `foreground` | fundo `#4E9EF0`, `shadow-md` | uma por tela: Connect Wallet, Create Policy, Activate Protection |
| **Secondary** | fundo `surface-raised`, borda `border`, texto `foreground` | borda `border-strong`, fundo `#F4F8FB` | ações de apoio |
| **Ghost** | transparente, texto `muted` | fundo `brand-soft`, texto `brand-strong` | ações em tabela e toolbar |
| **Link** | texto `brand-strong`, sublinhado no hover | — | navegação inline |
| **Destructive** | fundo `danger-soft`, texto `danger`, borda `#F0CFCB` | fundo `#F5DDDA` | revogar, break-glass |

Nunca preencher um botão com `danger` sólido — a paleta de destrutivo é suave
por decisão, e a confirmação vem do `ConfirmDialog`, não do peso visual.

Estados: `disabled` = 40% de opacidade, sem sombra, `cursor-not-allowed`;
`loading` = spinner de 16px substituindo o ícone, largura preservada, texto
mantido.

### 8.2 Card

`bg-surface`, raio `lg`, padding 24px, `shadow-md`, sem borda.
Card clicável: `shadow-lg` + `translate-y-[-2px]` no hover, transição 160ms.
Card de destaque (KPI, resumo do agente): raio `xl`, padding 32px.
Card sobre `surface` (aninhado): usa `surface-raised` para se destacar.

### 8.3 Badge de status

Pill (`radius-full`), altura 24px, padding `0 10px`, `mono-sm` em 500,
`bg: *-soft`, `color: *-fg`, ícone de 12px à esquerda.

O badge `Fallback` recebe **borda tracejada** de 1px em `warning` além do fundo
âmbar. É o único badge com tratamento de forma diferente, justamente porque a
arquitetura exige que um verdict de fallback nunca seja confundível com um
verdict real do 0G (§4.2 de `AEGIS_ARCHITECTURE.md`).

### 8.4 Formulários

- Label: `label`, `foreground`, 8px acima do campo.
- Input: altura 40px, `bg surface-raised`, borda `border`, raio `md`, padding
  12px. Foco: borda `brand`, anel de 2px em `brand-strong` com offset 1px.
- Campos que recebem dado técnico (endereço, hash, amount, nonce) usam
  `font-mono`.
- Texto de ajuda: `caption` em `muted`, 6px abaixo.
- Erro: borda `danger`, mensagem em `caption`/`danger` com ícone de 12px. A
  validação aparece no blur, não a cada tecla.
- Campos de valor mostram o token como sufixo dentro do input, em `subtle`.

### 8.5 Tabela / DataTable

Cabeçalho: `overline` em `muted`, fundo `transparent`, borda inferior de 1px.
Linhas: altura 56px, `surface-raised`, divisor de 1px, hover `brand-soft`.
Colunas numéricas alinhadas à direita com `tabular-nums`.
Toda tabela precisa de `loading` (skeleton de 5 linhas), `empty` (`EmptyState`
centralizado) e `sem resultado de filtro` (mensagem distinta, com "limpar
filtros").

### 8.6 EmptyState

Ilustração ou ícone de 64px em `subtle`, título `h3`, descrição `body` em
`muted` com no máximo duas linhas, um CTA primário. Centralizado, com no mínimo
64px de padding vertical. É uma tela importante aqui — o dashboard vazio é o
primeiro estado real que todo usuário vê.

### 8.7 Modal / Dialog

Overlay `rgba(15, 42, 71, 0.24)` com `backdrop-blur-sm`. Painel em
`surface-raised`, raio `xl`, `shadow-xl`, largura 480px (560px para formulários),
padding 32px. Botão de fechar no canto superior direito, 32px, variante ghost.
Ações no rodapé alinhadas à direita, primária por último.

`ConfirmDialog` de ação destrutiva: ícone de alerta em `danger-soft`, lista do
que vai acontecer, e — para break-glass e revogação — campo exigindo digitar o
nome do agente.

### 8.8 Toast

Canto inferior direito, `surface-raised`, raio `lg`, `shadow-lg`, barra de 3px
na cor semântica à esquerda, ícone + título + descrição opcional.
Duração 5s (erros não somem sozinhos). Máximo 3 empilhados.

### 8.9 Tabs

Underline, não pill. Aba ativa: texto `foreground` (600) com barra de 2px em
`brand`. Inativa: `muted`. Hover: `foreground`.

### 8.10 Sidebar

`bg surface`, sem borda direita (o contraste com `background` já separa).
Item: altura 40px, raio `md`, ícone de 18px + label `body-sm`.
Ativo: `bg brand-soft`, texto `brand-strong`, ícone `brand-strong`.
Hover: `bg surface-raised`.
Logo no topo com 32px de altura, direto sobre `surface`, sem container de cor.
Na sidebar colapsada (72px), só o mark, centralizado, mantendo os 32px.

---

## 9. Ícones e elementos gráficos

**Biblioteca:** [Lucide](https://lucide.dev) — traço de 1.5px, tamanhos 16 / 18
/ 20 / 24. Coerente com a leveza da tipografia. Sem misturar bibliotecas.

Cor padrão do ícone: `muted`. Ativo/interativo: `brand-strong`. Dentro de
badges: herda a cor do status.

**Formas 3D decorativas** (referência Comp.vc): permitidas na landing, em
empty states e no topo de seções de destaque. Regras:

- Paleta restrita a tons de `brand` e `surface`, sempre em opacidade ≤ 40%.
- Superfície fosca com gradiente suave — nada de reflexo especular, metal ou
  vidro.
- Sempre atrás do conteúdo, nunca sobrepondo texto.
- Máximo de dois elementos por viewport.
- Zero no shell da aplicação (dashboard, tabelas, formulários) — lá, a
  decoração é o espaço em branco.

---

## 10. Movimento

Discreto e curto. Movimento excessivo lê como instabilidade, que é o oposto do
que o produto vende.

| Interação | Duração | Curva |
|---|---|---|
| Hover, foco, mudança de cor | 120ms | `ease-out` |
| Elevação de card, dropdown | 160ms | `cubic-bezier(0.2, 0, 0, 1)` |
| Modal, drawer | 220ms | `cubic-bezier(0.2, 0, 0, 1)` |
| Entrada de página / lista | 240ms, fade + 8px de subida | `ease-out` |

A **única** animação contínua permitida é o passo em andamento do
`ReceiptTimeline` e do simulator: um pulso lento (1.6s) de opacidade entre 60% e
100%. Sem spinners infinitos onde um skeleton resolve.

Respeitar `prefers-reduced-motion: reduce` — nesse caso, só transição de
opacidade, sem deslocamento.

---

## 11. Acessibilidade

- Contraste mínimo **4.5:1** para texto e **3:1** para bordas de componente e
  ícones significativos. As razões verificadas estão nas tabelas da §3.
- Foco visível sempre, em `brand-strong`, com offset de 2px. Nunca
  `outline: none` sem substituto.
- Alvo de toque mínimo 44×44px em mobile.
- Cor nunca é o único portador de informação: status leva ícone e texto.
- Toda tabela tem `<caption>` ou `aria-label`; todo ícone-botão tem
  `aria-label`.
- Modal com foco preso, `Esc` fecha, foco volta ao gatilho.
- Mudanças assíncronas (verdict chegou, transação indexada) anunciadas via
  `aria-live="polite"`.
- Hierarquia de heading correta: um `h1` por página, sem pular níveis.

---

## 12. Tema

**Light-only nesta entrega.** A paleta foi construída para fundo claro e os
contrastes da §3 valem só para ele. Remover o bloco
`@media (prefers-color-scheme: dark)` do `globals.css` do scaffold — deixá-lo
faz o Next escurecer o fundo em máquinas com tema escuro e quebrar tudo.

Se o modo escuro entrar depois, ele exige uma segunda rodada de derivação de
tokens e reverificação de contraste; não é inversão automática.

---

## 13. Organização de código

Referência: [`anthropics/claude-cookbooks`](https://github.com/anthropics/claude-cookbooks).
O que adotamos dali — a estrutura é organizada **por capacidade**, com exemplos
autocontidos e prontos para copiar, indo do fundamental ao avançado:

- **Agrupar por capacidade, não por tipo de arquivo.** Uma feature carrega
  junto seus componentes, hooks, tipos e mocks, em vez de espalhá-los por
  `components/`, `hooks/` e `types/` globais.
- **Módulo autocontido.** Cada feature deve ser legível sem abrir cinco pastas —
  é o que faz os notebooks da referência funcionarem isoladamente.
- **Do simples ao avançado.** Componente base primeiro, composição depois;
  nenhum componente de UI conhece regra de negócio.

```
app/                      rotas (App Router) — páginas finas, só composição
components/
  ui/                     primitivas: Button, Card, Badge, Input, Table, Dialog
  layout/                 AppShell, Sidebar, Topbar
features/
  agents/                 components/ · hooks/ · types.ts · mock.ts
  policies/
  receipts/
  simulator/
lib/
  api/                    camada trocável mock → real
  mock/                   fixtures
  types/                  contratos compartilhados (espelham a arquitetura)
  utils/                  formatadores: endereço, valor, data, hash
styles/                   tokens além do globals.css, se necessário
docs/                     este documento e os demais
```

### 13.1 Convenções

- Server Components por padrão; `"use client"` só onde há estado ou evento, e
  o mais fundo possível na árvore.
- Nomes: componente `PascalCase.tsx`, hook `useCamelCase.ts`, utilitário
  `camelCase.ts`.
- Formatação de dado técnico centralizada em `lib/utils/format.ts`
  (`truncateAddress`, `formatAmount`, `formatHash`, `formatRelativeTime`) —
  nenhuma tela formata hash na mão.
- Componente de UI não faz fetch. Dados descem por props ou vêm de
  `lib/api` no Server Component da rota.
- Toda primitiva de `components/ui` aceita `className` e encaminha `ref`.

### 13.2 Quando entrar IA de verdade

Ainda não há feature de IA no front (o agente é provisionado pelo backend), mas
quando houver — explicação em linguagem natural de um verdict, assistente de
policy builder — valem as práticas da referência:

- Chave de API **nunca** no cliente. A chamada sai de Route Handler ou Server
  Action.
- Prompts em arquivos versionados (`lib/ai/prompts/`), não em template string
  no meio do componente.
- Respostas estruturadas com schema tipado e validado antes de renderizar.
- Streaming com estado visível de "gerando", e sempre um fallback determinístico
  se o modelo falhar — mesmo princípio do fallback do 0G.
- Saída de modelo é claramente rotulada como gerada por IA. Em um produto de
  auditoria, texto de modelo não pode se passar por dado on-chain.

---

## 14. Checklist de revisão

Antes de dar merge em qualquer tela:

- [ ] Nenhum hex literal no componente — só tokens.
- [ ] Manrope no texto, JetBrains Mono em todo dado técnico.
- [ ] Azul `#62AFFC` só como destaque pontual; texto azul usa `brand-strong`.
- [ ] Botão primário `brand` com rótulo `#0F2A47`, não branco.
- [ ] `loading`, `empty`, `error` e `sem-resultado` implementados.
- [ ] Sombra no máximo `shadow-lg` (`xl` só em modal).
- [ ] Foco visível em todo elemento interativo.
- [ ] Status com ícone + texto, não só cor.
- [ ] Hash e endereço truncados no padrão 6+4, com copiar.
- [ ] Espaço entre seções ≥ 48px; nada encostado na borda do card.
- [ ] Funciona em 1280px e em 375px.
