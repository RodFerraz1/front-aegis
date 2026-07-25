/**
 * Operações de escrita do wizard (interface-escrita.md §5.1):
 *   createAgent → POST /agents        (conecta um agente já existente)
 *   createPolicy → POST /policies     (schema ainda placeholder — ver PolicyRecord)
 *   activateProtection → POST /agents/:id/activate
 * Mock: latência artificial + persistência em localStorage. Trocar o corpo
 * destas funções por HTTP é toda a integração que o backend precisa fazer.
 *
 * Sem criação de wallet aqui: o Safe protegido é provisionado pelo backend
 * depois da ativação, não por um passo do wizard (decisions.md 2026-07-24).
 */
import { AGENTS } from "@/lib/mock/agents";
import {
  patchCreatedAgent,
  readCreatedAgents,
  upsertCreatedAgent,
} from "@/lib/mock/store";
import { mockHash } from "@/lib/utils/mockHash";
import type { AgentProfile, AgentType, Capability, PolicyRecord } from "@/lib/types/aegis";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function createAgent(input: {
  name: string;
  type: AgentType;
  description?: string;
  capabilities: Capability[];
}): Promise<AgentProfile> {
  await delay(1400);

  const name = input.name.trim();
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const candidateId = `agt_${slug}`;

  // Exclui o próprio candidato: reenviar o mesmo nome depois de um "Back" no
  // wizard não deve ser lido como duplicata — é o mesmo agente sendo editado.
  const taken = [...AGENTS, ...readCreatedAgents()].some(
    (a) => a.id !== candidateId && a.name.toLowerCase() === name.toLowerCase(),
  );
  if (taken) {
    throw new Error(`An agent named “${name}” already exists.`);
  }

  const profile: AgentProfile = {
    id: candidateId,
    name,
    type: input.type,
    description: input.description || undefined,
    capabilities: input.capabilities,
    createdAt: new Date().toISOString(),
  };

  // Reflete no dashboard imediatamente, ainda sem política / proteção ativa.
  upsertCreatedAgent({
    id: profile.id,
    name: profile.name,
    type: profile.type,
    status: "unprotected",
    wallet: "",
    balanceHbar: 0,
    policySummary: "—",
    lastActionAgo: "just connected",
    description: profile.description,
    capabilities: profile.capabilities,
    createdAt: profile.createdAt,
    // Safe provisionado pelo backend depois da ativação.
    walletInfo: null,
    policy: null,
  });

  return profile;
}

export async function createPolicy(
  agentId: string,
  fields: Record<string, string>,
): Promise<PolicyRecord> {
  await delay(1200);

  const record: PolicyRecord = {
    fields,
    policyHash: mockHash(`${agentId}:${JSON.stringify(fields)}`),
  };

  const preview = Object.values(fields).find((v) => v.trim())?.slice(0, 40);
  patchCreatedAgent(agentId, {
    policySummary: preview ? `${preview}…` : "Policy attached",
    policy: record,
  });

  return record;
}

export async function activateProtection(agentId: string): Promise<void> {
  await delay(900);
  patchCreatedAgent(agentId, { status: "protected" });
}
