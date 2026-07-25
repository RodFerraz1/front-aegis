/**
 * Contratos compartilhados do front. Espelham a nomenclatura de
 * docs/AEGIS_ARCHITECTURE.md (§3–§4) — se o campo existe lá, o nome é o mesmo.
 */

export type AgentStatus = "protected" | "unprotected" | "paused" | "compromised";

export interface Agent {
  id: string;
  name: string;
  /** Payment / API Buyer / DeFi / Treasury / Other (§3.2). */
  type: string;
  status: AgentStatus;
  /** Endereço do Safe (ProtectedAgentWallet). */
  wallet: string;
  balanceHbar: number;
  /** Resumo da política ativa, para exibição no card. */
  policySummary: string;
  lastActionAgo: string;
}

/**
 * Tipos de agente do formulário de registro. AEGIS não cria o agente — o
 * usuário conecta um agente que já roda em outro lugar (decisions.md,
 * entrada 2026-07-24 "supersedes AEGIS-creates-the-agent").
 */
export type AgentType =
  | "Payment Agent"
  | "API Buyer"
  | "Treasury Agent"
  | "DeFi Agent"
  | "Custom";

/** O que o agente está autorizado a tentar fazer — declarado no registro. */
export type Capability =
  | "pay_service_provider"
  | "call_api"
  | "transfer_tokens"
  | "execute_defi_action"
  | "request_approval";

export const CAPABILITY_LABELS: Record<Capability, string> = {
  pay_service_provider: "Pay service provider",
  call_api: "Call API",
  transfer_tokens: "Transfer tokens",
  execute_defi_action: "Execute DeFi action",
  request_approval: "Request approval",
};

/** Retorno de createAgent — o registro do agente conectado dentro do AEGIS. */
export interface AgentProfile {
  id: string;
  name: string;
  type: AgentType;
  description?: string;
  capabilities: Capability[];
  createdAt: string;
}

/**
 * Provisionado pelo backend depois da ativação — não existe passo de UI no
 * onboarding para isso (decisions.md 2026-07-24). Mantido aqui para a S11
 * (Protected Wallet Detail), que só lê o que o backend já criou.
 */
export interface ProtectedWalletInfo {
  address: string;
  agentSigner: string;
  aegisCosigner: string;
  guardian: string;
  guardianManaged: boolean;
  threshold: "2-of-3";
}

/**
 * Payload/retorno de createPolicy. Schema real ainda não definido com o
 * time de backend — `fields` é um placeholder genérico até a política ter
 * uma especificação (decisions.md 2026-07-24).
 */
export interface PolicyRecord {
  policyHash: string;
  fields: Record<string, string>;
}

/**
 * Detalhe completo de um agente (S10). O backend compõe isso em
 * `GET /agents/:id`; no mock vem do store + fixtures.
 */
export interface AgentDetail extends Agent {
  description?: string;
  capabilities: Capability[];
  createdAt: string;
  /** Safe provisionado pelo backend — null enquanto não existir. */
  walletInfo: ProtectedWalletInfo | null;
  policy: PolicyRecord | null;
}

/** Janela do filtro de período da faixa de métricas (S03). */
export type StatsPeriod = 7 | 30 | 90 | "all";

/** Faixa de métricas do dashboard (S03) — leitura, não clicável. */
export interface DashboardStats {
  totalTrades: number;
  approved: number;
  denied: number;
  hbarTransacted: number;
}

export type Verdict = "ALLOW" | "DENY";
export type VerificationMode = "real" | "fallback";

export interface ActivityEntry {
  id: string;
  agentId: string;
  agentName: string;
  /** actionType do payload (§4.1). */
  actionType: string;
  /** ISO 8601 — única fonte de data; exibição via lib/utils/format. */
  timestamp: string;
  verdict: Verdict;
  /** Verdict real do 0G ou fallback assinado localmente (§4.2). */
  mode: VerificationMode;
  amountHbar: number;
  token: "HBAR";
  reason?: string;
}
