/**
 * Camada trocável mock → real (interface-escrita.md §4).
 * Quando o backend existir, só o corpo destas funções muda.
 */
import { AGENTS } from "@/lib/mock/agents";
import { ACTIVITY } from "@/lib/mock/activity";
import { readCreatedAgentDetails, readCreatedAgents } from "@/lib/mock/store";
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
): Promise<DashboardStats> {
  await delay(MOCK_DELAY_MS);

  const inWindow =
    period === "all"
      ? ACTIVITY
      : ACTIVITY.filter((e) => {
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
