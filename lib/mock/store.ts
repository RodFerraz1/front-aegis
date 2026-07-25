/**
 * Estado mutável da fase mockada: agentes criados pelo wizard vivem em
 * localStorage para que o dashboard e o detalhe (S10) os vejam
 * (interface-escrita.md §4). Some inteiro quando o backend assumir as
 * mutações — `AgentDetail` é o mesmo shape que `GET /agents/:id` devolve.
 */
import type { Agent, AgentDetail } from "@/lib/types/aegis";

const KEY = "aegis.mock-agents";

/**
 * Registros gravados antes da S10 têm só o shape `Agent` (sem capabilities,
 * policy, createdAt). Normaliza na leitura para o resto do app poder confiar
 * no shape completo — sem isso, `agent.capabilities.map` quebra.
 */
function normalize(raw: Partial<AgentDetail> & Agent): AgentDetail {
  return {
    ...raw,
    capabilities: raw.capabilities ?? [],
    createdAt: raw.createdAt ?? new Date().toISOString(),
    walletInfo: raw.walletInfo ?? null,
    policy: raw.policy ?? null,
  };
}

export function readCreatedAgentDetails(): AgentDetail[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.map(normalize) : [];
  } catch {
    return [];
  }
}

/** Resumo para o dashboard — AgentDetail já satisfaz Agent. */
export function readCreatedAgents(): Agent[] {
  return readCreatedAgentDetails();
}

export function upsertCreatedAgent(agent: AgentDetail) {
  const rest = readCreatedAgentDetails().filter((a) => a.id !== agent.id);
  localStorage.setItem(KEY, JSON.stringify([agent, ...rest]));
}

export function patchCreatedAgent(id: string, patch: Partial<AgentDetail>) {
  const target = readCreatedAgentDetails().find((a) => a.id === id);
  if (!target) return;
  upsertCreatedAgent({ ...target, ...patch });
}
