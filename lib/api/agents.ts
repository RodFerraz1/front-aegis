/**
 * Camada trocável mock → real (interface-escrita.md §4).
 * Quando o backend existir, só o corpo destas funções muda.
 */
import { AGENTS } from "@/lib/mock/agents";
import { ACTIVITY } from "@/lib/mock/activity";
import {
  patchCreatedAgent,
  readCreatedAgentDetails,
  readCreatedAgents,
} from "@/lib/mock/store";
import { mockHash } from "@/lib/utils/mockHash";
import type {
  ActivityEntry,
  Agent,
  AgentDetail,
  DashboardStats,
  StatsPeriod,
} from "@/lib/types/aegis";

const MOCK_DELAY_MS = 600;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function listAgents(): Promise<Agent[]> {
  await delay(MOCK_DELAY_MS);
  // Criados no wizard primeiro (mais recentes), depois os fixtures.
  return [...readCreatedAgents(), ...AGENTS];
}

export async function listActivity(agentId?: string): Promise<ActivityEntry[]> {
  await delay(MOCK_DELAY_MS);
  return agentId ? ACTIVITY.filter((e) => e.agentId === agentId) : ACTIVITY;
}

/**
 * POST /agents/:id/reveal-key — expõe a chave do co-signer AEGIS.
 *
 * Ação irreversível: expor a chave é o que dispara o break-glass
 * (AEGIS_ARCHITECTURE.md §2.5), então o agente sai de `protected` e passa a
 * `compromised` — não pode mais operar sob AEGIS até um novo ser criado.
 *
 * TODO(backend): exigir código 2FA verificado no servidor antes de devolver
 * a chave. O front já envia `twoFactorCode`; hoje ele é ignorado no mock.
 */
export async function revealAegisKey(
  agentId: string,
  twoFactorCode: string,
): Promise<{ privateKey: string }> {
  void twoFactorCode; // validado no backend quando o 2FA existir
  await delay(1200);
  patchCreatedAgent(agentId, { status: "compromised" });
  return { privateKey: mockHash(`${agentId}:aegis-cosigner-key`) };
}

/** GET /agents/:id — detalhe completo da S10. */
export async function getAgentDetail(id: string): Promise<AgentDetail | null> {
  await delay(MOCK_DELAY_MS);
  return (
    readCreatedAgentDetails().find((a) => a.id === id) ??
    AGENTS.find((a) => a.id === id) ??
    null
  );
}


export async function getDashboardStats(
  period: StatsPeriod = 30,
  /** Restringe a um agente (faixa de métricas da S10). */
  agentId?: string,
): Promise<DashboardStats> {
  await delay(MOCK_DELAY_MS);

  const scoped = agentId
    ? ACTIVITY.filter((e) => e.agentId === agentId)
    : ACTIVITY;

  const inWindow =
    period === "all"
      ? scoped
      : scoped.filter((e) => {
          const ageMs = Date.now() - new Date(e.timestamp).getTime();
          return ageMs <= period * 24 * 60 * 60 * 1000;
        });

  const approved = inWindow.filter((e) => e.verdict === "ALLOW");
  const denied = inWindow.filter((e) => e.verdict === "DENY");
  return {
    totalTrades: inWindow.length,
    approved: approved.length,
    denied: denied.length,
    // Denied actions never execute — só o volume aprovado se move (§4.4 arch).
    hbarTransacted: approved.reduce((sum, e) => sum + e.amountHbar, 0),
  };
}
