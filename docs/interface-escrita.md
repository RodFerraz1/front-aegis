# AEGIS — Interface Escrita (planejamento de telas)

Documento de referência do front-end. Descreve **todas as telas** necessárias
para o sistema descrito em [`AEGIS_ARCHITECTURE.md`](AEGIS_ARCHITECTURE.md)
funcionar, o que cada uma mostra, quais estados precisa cobrir e quais dados
consome.

Escopo desta entrega: **front-end mockado**. Nada de RPC, wagmi, subgraph ou
backend real — toda leitura/escrita passa por uma camada de mock que expõe a
mesma assinatura que a API real vai expor, para que os devs substituam a
implementação sem tocar nas telas.

---

## 0. Premissas e convenções

Decisões assumidas aqui (mude e o resto do doc se ajusta):

- **Idioma da UI:** inglês. Toda a documentação do produto está em inglês e os
  termos são de domínio (`Protected Wallet`, `Decision Receipt`, `co-signature`).
  A documentação interna, incluindo este arquivo, continua em português.
- **Stack:** Next.js 16 (App Router, já instalado), React 19, TypeScript,
  Tailwind v4. Recomendo adicionar `shadcn/ui` — os padrões de tabela, dialog,
  form, tabs e toast cobrem quase tudo aqui e economizam dias.
- **Tema:** dark-first. É um produto de segurança/infra cripto; o modo claro
  fica como ajuste posterior.
- **Rede:** Hedera testnet, cadeia única (ver `decisions.md`). O seletor de
  rede existe visualmente mas só tem uma opção.
- **Mock:** `lib/mock/*` guarda os fixtures; `lib/api/*` expõe funções
  assíncronas com latência artificial (200–800ms) e possibilidade de forçar
  erro. As telas só conhecem `lib/api`.
- **Estados obrigatórios:** toda tela de dados precisa de `loading`, `empty`,
  `error` e `success`. Estão listados por tela abaixo porque é justamente isso
  que costuma faltar quando o front é entregue "pronto".

### 0.1 Vocabulário de status (usar em toda a UI)

| Status | Onde aparece | Cor |
|---|---|---|
| `Protected` | agente/wallet com política ativa e co-signer saudável | verde |
| `Unprotected` | agente registrado sem política ativa | cinza |
| `Paused` | proteção suspensa pelo operador | âmbar |
| `Compromised` | chave exposta → break-glass disparado (§2.5 arch) | vermelho |
| `Allowed` | receipt com verdict `ALLOW` executado | verde |
| `Denied` | receipt com verdict `DENY` ou falha na checagem AEGIS | vermelho |
| `Pending` | proposta aguardando verificação/co-assinatura | azul |
| `Indexing` | executada on-chain, ainda não indexada pelo subgraph (§9.7) | azul claro |
| `Fallback` | verdict gerado sem 0G, assinado localmente (§4.2) | âmbar |

O badge `Fallback` **nunca** pode ser visualmente igual ao verdict 0G real —
é requisito explícito da arquitetura ("never present a fallback verdict as a
real 0G verdict").

---

## 1. Mapa de navegação

```
/                             Landing + Connect Wallet
│
├── /onboarding               Wizard "Protect Agent" (3 passos + sucesso)
│
├── /dashboard                Overview + grade de agentes
│   └── /agents/[id]          Detalhe (tabs: Overview | Wallet | Policies | Activity | Settings)
│       └── /agents/[id]/wallet/migrate    Migração de wallet (break-glass)
│
├── /policies                 Lista de políticas
│   ├── /policies/new         Policy builder
│   └── /policies/[id]        Detalhe + versões + revogação
│
├── /activity                 Audit log global
│   └── /activity/[receiptId] Decision Receipt viewer
│
├── /approvals                Fila de co-assinatura (pending)
├── /security                 Recovery / break-glass / rotação de signer
├── /settings                 Operador, alertas, billing, API keys
└── /status                   Saúde dos componentes (0G, co-signer, subgraph, Hedera)
```

Layout global: sidebar fixa (Dashboard, Policies, Activity, Approvals,
Security, Settings) + topbar com seletor de rede, badge de saúde do
sistema, sino de notificações e conta conectada.

---

## 2. Telas

### S01 — Landing / Connect Wallet
**Rota:** `/` · **Auth:** pública

Porta de entrada do fluxo (§3.1 arch, passo 1 do diagrama de user flow).

- Hero: nome, tagline ("A safety layer for agents that move value"), resumo em
  3 bullets do que o AEGIS faz.
- Botão primário **Connect Wallet** → abre modal de seleção (MetaMask,
  WalletConnect, Coinbase — mockados, qualquer clique "conecta").
- Diagrama/ilustração do fluxo protegido, versão simplificada.
- Rodapé com links para docs e status.

**Estados:** desconectado (padrão) · conectando (spinner no modal) · erro de
conexão (usuário "rejeitou") · já conectado → redireciona para `/dashboard`.

---

### S02 — Wallet Connect Modal
**Componente global**, não é rota.

Lista de carteiras, estado "connecting…", erro com retry, e — quando conectado
— resumo com endereço truncado, saldo HBAR e botão **Disconnect**. Reutilizado
no topbar.

---

### S03 — Dashboard / Overview
**Rota:** `/dashboard`

A tela que o passo 6 do user flow chama de "Dashboard Ready".

- **KPIs:** agentes protegidos · políticas ativas · ações aprovadas (24h/7d) ·
  ações bloqueadas · volume movimentado (HBAR) · fees pagas ao AEGIS.
- **Banner de saúde:** 0G online/fallback, co-signer up/down, lag do subgraph.
  Só aparece quando há degradação; clicável → `/status`.
- **Lista de agentes** (cards): nome, tipo, status, saldo da protected wallet,
  última ação, política ativa.
- **Atividade recente:** últimos 10 receipts (verdict, agente, destino, valor,
  hora) → clique vai para S14.
- **Gráfico:** approved vs. denied por dia (7 dias).

**Estados:**
- `empty` — **crítico**: "No protected agents yet" + CTA **+ Protect Agent**.
  É literalmente o passo 4 do onboarding na arquitetura.
- `loading` — skeletons dos cards.
- `error` — falha ao ler o subgraph, com botão retry e aviso de que a execução
  não depende dessa leitura (§9.7).

---

### S04 — Wizard: Protect Agent (casca)
**Rota:** `/onboarding`

Stepper de 3 passos, com progresso persistido (se o usuário sair e voltar,
retoma). Cada passo é uma tela abaixo. Botão **Cancel** com confirmação.

Passos: `Register Agent` → `Create Policy` → `Activate Protection`. Sem passo
de wallet — ver nota em S06.

---

### S05 — Passo 1: Register Agent
**Rota:** `/onboarding?step=agent`

Formulário exatamente como §3.2 da arquitetura:

> **Revisão 2026-07-24 (ver `decisions.md`):** AEGIS não cria o agente. O
> usuário conecta um agente que já roda em outro lugar. Isso muda os campos
> abaixo e elimina o passo de criação de wallet do wizard — a wallet passa a
> ser provisionada pelo backend depois da ativação, sem tela dedicada.

| Campo | Tipo | Regras |
|---|---|---|
| `Agent name` | texto | obrigatório, 3–32 chars, ex. `TreasuryBot` |
| `Agent type` | select | Payment Agent · API Buyer · Treasury Agent · DeFi Agent · Custom |
| `Description` | textarea | opcional, até 280 chars |
| `Capabilities` | checkboxes | Pay service provider · Call API · Transfer tokens · Execute DeFi action · Request approval — pelo menos uma obrigatória |

Copy importante: deixar claro que o usuário está **conectando** um agente que
já existe, não que o AEGIS está criando ou hospedando um. Nada de endpoint ou
signer nesta tela — isso é responsabilidade de como o agente já roda hoje, não
do registro dentro do AEGIS.

Ao submeter: estado de progresso curto ("Connecting agent…") e avanço direto
para o próximo passo — sem tela de recap intermediária.

**Estados:** validação por campo · nome duplicado · falha na conexão com retry.

---

### S06 — ~~Create Protected Wallet~~ (removida do wizard)

Removida em 2026-07-24: a criação da protected wallet não é mais um passo de
UI. O backend provisiona o Safe 2-of-3 depois da ativação (§3.3 arch). A tela
de leitura que mostra owners/threshold/status continua existindo como parte da
S11 (Protected Wallet Detail) — ela só passa a ler o que o backend já criou,
em vez de disparar a criação.

---

### S07 — Passo 2: Create Policy (Policy Builder)
**Rota:** `/onboarding?step=policy`

> **Placeholder deliberado.** O schema real da política (quais campos, quais
> tipos, quais regras de validação) ainda não foi definido com o time de
> backend. Em vez de simular uma especificação que pode mudar, esta tela tem
> **5 campos genéricos com rótulos lorem ipsum** — existem para o formulário
> ter forma, gerar um `policyHash` e dar aos devs um lugar óbvio para
> substituir pelos campos reais quando a especificação chegar. Não é a S07
> final; é o estado desta tela até a política ter um contrato definido.

Comportamento: preencher os 5 campos → **Create policy** → gera `policyHash`
mockado a partir do conteúdo preenchido → avança direto para o próximo passo.
Sem validação cruzada nem resumo lateral nesta versão — isso volta quando os
campos reais existirem.

**Estados:** submissão em progresso · erro.

---

### S08 — Passo 3: Activate Protection + Sucesso
**Rota:** `/onboarding?step=activate`

Revisão final antes de ligar a proteção (§3.5):

- Cards de resumo: agente (nome, tipo, capabilities) e política (`policyHash`,
  quantidade de campos preenchidos). Sem card de wallet — ela ainda não existe
  neste ponto do fluxo.
- Checkbox de reconhecimento dos limites: o AEGIS previne execução não
  autorizada, **não** oferece seguro nem cobre falha de contraparte (§14).
- Botão **Activate Protection**.
- Tela de sucesso: badge grande `Protected by AEGIS`, resumo, e dois CTAs —
  **Go to dashboard**, **Protect another agent**.

---

### S09 — ~~Agents (lista)~~ (absorvida pela S03)

Removida em 2026-07-24: o dashboard **é** a grade de agentes. Busca, filtro por
status e ordenação entram na própria S03 quando o volume justificar.

---

### S10 — Agent Detail
**Rota:** `/agents/[id]` · tabs internas

**Header:** nome, `Agentic ID` copiável, tipo, status, endereço do Safe,
saldo, botões **Pause protection** / **Propose transaction** / **Edit**.

- **Tab Overview** — metadata, endpoint, descrição, política vigente com
  `policyHash`, mini-timeline das últimas ações, KPIs do agente.
- **Tab Wallet** → S11.
- **Tab Policies** — políticas vinculadas, versões, qual está ativa, botão
  **New policy** e **Revoke**.
- **Tab Activity** — audit log filtrado por este agente (mesmo componente da
  S13).
- **Tab Settings** — renomear, alterar endpoint, pausar, e a zona perigosa:
  desativar proteção / migrar wallet (leva para S12 com confirmação forte).

---

### S11 — Protected Wallet Detail
**Rota:** `/agents/[id]` (tab Wallet) — ou `/agents/[id]/wallet`

- Endereço do Safe, rede, link para o explorer.
- Saldos por token.
- **Owners e threshold**, com o papel de cada um e um aviso permanente de que o
  guardian só age em recuperação.
- Status do módulo/guard AEGIS (ativo/inativo).
- Histórico de execuções da wallet.
- Ações: depositar (mostra endereço + QR), **Rotate signer**, **Migrate funds**
  (→ S18).

**Estado especial:** se a wallet estiver `Compromised`, a tela inteira ganha
uma faixa vermelha e o badge `Protected by AEGIS` **some** — a arquitetura diz
que a exposição da chave por si só derruba esse status (§2.5).

---

### S12 — Policies (lista)
**Rota:** `/policies`

Tabela: nome/label, agente, action type, tokens, max por ação, max diário,
deadline, status (`Active` / `Expired` / `Revoked` / `Draft`), `policyHash`
truncado + copiar, versão.
Filtros por agente e status. CTA **New policy** (→ S07).

---

### S13 — Policy Detail
**Rota:** `/policies/[id]`

- Todos os campos em modo leitura, agrupados como no builder.
- `policyHash` completo, nonce, versão, criada em / por, deadline com contagem
  regressiva.
- **Histórico de versões** com diff entre versões (o que mudou de v1 → v2).
- Estatísticas: quantas ações essa política aprovou e bloqueou.
- Ações: **Duplicate**, **New version**, **Revoke** (dialog de confirmação
  explicando que revogar bloqueia execuções futuras do agente).

---

### S14 — Activity / Audit Log
**Rota:** `/activity`

O log auditável alimentado pelo subgraph (§5.3). Provavelmente a tela mais
usada depois do dashboard.

- Filtros: agente, verdict (`ALLOW`/`DENY`), período, token, destino, modo
  (`0G` vs `fallback`), faixa de valor.
- Colunas: timestamp, agente, action type, destino, token, valor, verdict,
  modo de verificação, fee AEGIS, tx hash.
- Linha expansível com o motivo da decisão.
- **Export CSV** (a arquitetura pede "exportable audit log").
- Paginação/infinite scroll.
- Indicador de lag do subgraph: "Synced 12s ago" + itens `Indexing` no topo,
  otimistas, antes de aparecerem indexados (§9.7).

**Estados:** empty ("No activity yet — your agents haven't proposed anything") ·
loading · erro do subgraph · filtro sem resultado.

---

### S15 — Decision Receipt Viewer
**Rota:** `/activity/[receiptId]`

Tela-chave para a auditoria e para a demo. Renderiza o Decision Receipt de
§4.3 de forma legível, não como JSON cru:

- **Cabeçalho:** verdict grande (`ALLOW` verde / `DENY` vermelho) + motivo.
- **Timeline vertical do fluxo**, marcando onde parou:
  `Agent proposed` → `0G/TeeML verified` → `AEGIS checks` → `Co-signature` →
  `Safe executed` → `Hedera payment` → `Indexed by The Graph`.
  Nos casos negados, o passo que falhou fica vermelho e os seguintes cinzas.
- **Bloco de proof:** provider, `mode: real | fallback` (com o aviso âmbar
  quando fallback), `receiptHash`, `proofRef`, timestamp, link do log bruto.
- **Bloco da ação:** agentId, wallet, destino, token, amount, nonce, deadline,
  `actionHash`, `policyHash` (link para a política), chainId.
- **Bloco de checagens do AEGIS** (§4.4) como checklist: identidade, policyHash,
  amount, token, destino, deadline, nonce, actionHash, assinatura do receipt,
  status da wallet, fee — cada item ✓ ou ✗.
- **Bloco de execução:** assinaturas coletadas (agente + AEGIS), tx hash na
  Hedera com link, fee do AEGIS destacada como parte do **mesmo** batch (§4.4).
- Botões: **Copy JSON**, **Download receipt**, **View on explorer**.

Variantes: `ALLOW` executado · `DENY` do 0G · `DENY` da checagem AEGIS (sem
co-assinatura) · `Pending` · `Indexing`.

---

### S16 — Approvals / Pending Queue
**Rota:** `/approvals`

Transações propostas que ainda não fecharam o ciclo: aguardando verificação
0G, aguardando co-assinatura, ou aguardando indexação.

Cada card mostra agente, ação proposta, valor, política aplicável, tempo em
espera e o passo atual. Ações: ver detalhe (S15), **Cancel proposal**, e —
quando aplicável ao operador — **Approve manually**.

**Estados:** empty ("Nothing waiting"), item travado há muito tempo (alerta de
co-signer possivelmente fora do ar, §9.2).

---

### S17 — ~~Transaction Simulator~~ (removida)

Removida do escopo em 2026-07-24. Existia só para disparar os passos 7–15 do
user flow sem backend — quem propõe transação no produto real é o agente, via
backend. Ver §6.

---

### S18 — Security / Recovery (break-glass)
**Rota:** `/security`

Cobre §2.5, §3.3 e §9.2/§9.3, que são requisitos, não extras.

- Estado dos signers: agent signer, AEGIS co-signer, recovery guardian —
  cada um com `healthy` / `unavailable` / `compromised`.
- **Rotate signer** — fluxo com confirmação e timelock exibido.
- **Emergency migration** — migrar fundos para outra wallet usando o guardian
  + o signer remanescente; mostra explicitamente o timelock/2FA pendente e um
  contador.
- **Break-glass** — desativa a wallet protegida atual e força migração. Dialog
  de confirmação com digitação do nome do agente e explicação de consequências.
- Histórico de eventos de segurança.

---

### S19 — Settings
**Rota:** `/settings`, com abas

- **Account** — wallet do operador, rede, desconectar.
- **Alerts** — toggles de notificação para failed transactions, policy
  violations, system health, key events (bloco "Monitoring & Alerts" do
  diagrama de arquitetura). Canais: e-mail / webhook.
- **Billing & fees** — fees pagas ao AEGIS por período, taxa vigente,
  histórico; deixa claro que a fee é cobrada no mesmo batch da execução (§8).
- **API keys** — chaves para o agente/integrações (mostradas uma única vez,
  com botão de revogar).
- **Danger zone** — desconectar todos os agentes / encerrar conta.

---

### S20 — System Status
**Rota:** `/status`

Saúde de cada dependência: 0G/TeeML (online / degradado / fallback ativo),
AEGIS co-signer, Hedera testnet, subgraph (com lag em segundos), contratos
(`PolicyRegistry`, `AgentRegistry`, `ReceiptRegistry`) com endereço e link.
Histórico de incidentes recentes.

---

### S21 — Notifications
**Painel lateral (drawer) acionado pelo sino do topbar.**

Lista cronológica: ação bloqueada, política prestes a expirar, limite diário
quase atingido, co-signer indisponível, migração pendente. Marcar como lida,
"ver tudo" → `/activity` com filtro aplicado.

---

### S22 — Telas de sistema / erro

Pequenas, mas precisam existir na entrega:

- **Not connected** — usuário tenta acessar rota interna sem wallet: card
  central com **Connect Wallet**.
- **Wrong network** — bloqueia a UI com botão **Switch to Hedera testnet**.
- **404** — rota inexistente.
- **500 / error boundary** — erro inesperado com retry (`app/error.tsx`).
- **Loading global** — `app/loading.tsx`.

---

## 3. Componentes compartilhados

Construir estes primeiro; as telas ficam montagem.

| Componente | Uso |
|---|---|
| `AppShell` | sidebar + topbar + área de conteúdo |
| `StatusBadge` | vocabulário da §0.1, uma fonte de verdade para cores |
| `VerdictBadge` | `ALLOW` / `DENY` / `Pending`, com variante `fallback` |
| `AddressChip` | endereço truncado + copiar + link explorer |
| `AgentCard` | usado no dashboard e na lista |
| `PolicyCard` / `PolicySummary` | resumo de política reaproveitado no builder |
| `ReceiptTimeline` | a timeline de 7 passos da S15 |
| `CheckList` | as checagens objetivas do AEGIS (§4.4) |
| `OwnersDiagram` | visual do Safe 2-of-3 com papéis |
| `DataTable` | tabela com filtro, ordenação, paginação, empty e skeleton |
| `EmptyState` | ícone + título + descrição + CTA |
| `Stepper` | wizard do onboarding |
| `ConfirmDialog` | ações destrutivas, com confirmação por digitação |
| `AmountDisplay` | valor + token + equivalente fiat opcional |
| `SyncIndicator` | "Synced Xs ago" do subgraph |
| `Toaster` | feedback de ações |

---

## 4. Camada de dados mockada

```
lib/
├── types/          AgentProfile, ProtectedWallet, Policy, DecisionReceipt, Execution
├── mock/           fixtures: agents.ts, policies.ts, receipts.ts, activity.ts
└── api/            agents.ts, policies.ts, receipts.ts, system.ts
```

Regras:

1. Os tipos espelham **literalmente** os JSONs de §4.1 e §4.3 da arquitetura.
   Se o campo se chama `proofRef.mode`, o tipo tem `proofRef.mode`.
2. `lib/api/*` exporta funções async (`listAgents()`, `getReceipt(id)`,
   `proposeTransaction(payload)`) com latência artificial. Trocar mock por
   `fetch` real é mudar o corpo dessas funções, nada mais.
3. Um `MOCK_DELAY` e um `MOCK_FAILURE_RATE` configuráveis por env, para os devs
   verem os estados de loading/erro sem gambiarra.
4. Estado das mutações (criar agente, criar política, propor transação) vive em
   memória/`localStorage` na sessão, para que a demo tenha continuidade.
5. Fixtures mínimos: 3 agentes (um `Protected`, um `Unprotected`, um `Paused`),
   4 políticas (ativa, expirada, revogada, rascunho), ~25 receipts misturando
   `ALLOW`, `DENY` do 0G, `DENY` da checagem AEGIS e um `fallback`.

---

## 5. Plano de execução

O objetivo da entrega é **um front que os devs de backend consigam plugar**:
toda tela existe porque há um endpoint para ela consumir. Nada é construído
para encenar comportamento que o backend vai produzir.

| Fase | Entrega | Telas | Status |
|---|---|---|---|
| 1 | Fundação — tokens, componentes base, tipos e mocks | — | ✅ |
| 2 | Entrada | S01, S02 | ✅ |
| 3 | Dashboard | S03 | ✅ |
| 4 | Onboarding / escrita | S04–S08 | ✅ |
| 5 | Detalhe e gestão | S10, S11, S12, S13 | pendente |
| 6 | Auditoria | S14, S15, S16 | pendente |
| 7 | Operação e sistema | S18, S19, S20, S21, S22 | pendente |

### 5.1 Contrato por tela

O que cada tela espera do backend. É por esta tabela que a integração deve ser
conversada — a assinatura vive em `lib/api/`, e trocar mock por HTTP é mudar o
corpo dessas funções.

| Tela | Operação esperada |
|---|---|
| S03 | `listAgents()`, `listActivity({ limit })` |
| S05 | `createAgent(payload)` → `AgentProfile` (conecta agente existente, não provisiona) |
| S07 | `createPolicy(agentId, fields)` → `policyHash` (`fields` é placeholder — schema TBD) |
| S08 | `activateProtection(agentId, policyHash)` |
| S10 | `getAgent(id)`, `pauseAgent(id)` |
| S11 | `getWallet(agentId)`, `rotateSigner(...)` |
| S12/S13 | `listPolicies({ agentId })`, `getPolicy(id)`, `revokePolicy(id)` |
| S14 | `listActivity({ filtros, cursor })`, `exportActivityCsv(filtros)` |
| S15 | `getReceipt(id)` → `DecisionReceipt` completo (§4.3) |
| S16 | `listPendingApprovals()`, `cancelProposal(id)` |
| S18 | `getSignerHealth()`, `startRecovery(...)`, `breakGlass(agentId)` |
| S20 | `getSystemHealth()` → 0G, co-signer, subgraph, contratos |

---

## 6. Fora do escopo desta entrega

Registrado para não virar expectativa:

- Conexão real de carteira (wagmi/RainbowKit), assinatura real, deploy de Safe.
- Chamadas ao 0G, ao co-signer ou à Hedera.
- Queries GraphQL reais no subgraph.
- Autenticação/sessão de servidor, multi-tenant, permissões por papel.
- "Bring your own agent" — roadmap, não esta versão (`decisions.md`).
- Internacionalização e modo claro.
- **Simular a proposta de uma transação** (ex-S17). Quem propõe é o agente, via
  backend. Uma tela que finge ser o agente vira código morto na integração — e
  é a razão pela qual a S17 saiu do escopo.

> **Critério usado para cortar.** Uma tela só sai se existir *apenas* porque o
> backend ainda não existe. Telas que renderizam um endpoint futuro ficam,
> mesmo que hoje leiam de mock — é justamente o que os devs vão plugar. Por
> esse critério, a S17 foi a única removida; a S15 (Receipt Viewer) fica,
> porque é a UI do `getReceipt(id)`.

---

## 7. Pontos que precisam de decisão do time

1. **Quem é o recovery guardian por padrão?** Um endereço do usuário ou um
   serviço gerido pelo AEGIS? Muda a S06 e a S18.
2. **O operador pode aprovar manualmente** uma transação que a política negou?
   A arquitetura não prevê — se não pode, a S16 perde o botão
   **Approve manually**.
3. **Um agente pode ter várias políticas ativas ao mesmo tempo**, ou só uma?
   Muda a S12/S13 e o resumo da S10.
4. **Fee do AEGIS:** percentual ou fixo? Precisa aparecer antes da execução na
   S17 e no recibo da S15.
