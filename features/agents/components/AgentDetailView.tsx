"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bot,
  ExternalLink,
  Pause,
  ShieldCheck,
  ShieldOff,
  TriangleAlert,
} from "lucide-react";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { formatDateTime, formatHbar, truncateAddress } from "@/lib/utils/format";
import { getDashboardStats } from "@/lib/api/agents";
import {
  CAPABILITY_LABELS,
  type ActivityEntry,
  type AgentDetail,
  type AgentStatus,
  type DashboardStats,
  type StatsPeriod,
} from "@/lib/types/aegis";
import { ActivityTable } from "@/features/dashboard/components/ActivityTable";
import {
  StatStrip,
  StatStripSkeleton,
} from "@/features/dashboard/components/StatStrip";
import { PeriodFilter } from "@/features/dashboard/components/PeriodFilter";
import { RevealKeyDialog } from "./RevealKeyDialog";

const STATUS_META: Record<
  AgentStatus,
  { label: string; tone: BadgeTone; icon: typeof ShieldCheck }
> = {
  protected: { label: "Protected", tone: "success", icon: ShieldCheck },
  unprotected: { label: "Unprotected", tone: "neutral", icon: ShieldOff },
  paused: { label: "Paused", tone: "warning", icon: Pause },
  compromised: { label: "Compromised", tone: "danger", icon: TriangleAlert },
};

const TABS = ["Overview", "Policy", "Settings"] as const;
type Tab = (typeof TABS)[number];

export function AgentDetailView({
  agent: initialAgent,
  activity,
}: {
  agent: AgentDetail;
  activity: ActivityEntry[];
}) {
  const [agent, setAgent] = useState(initialAgent);
  const [tab, setTab] = useState<Tab>("Overview");

  const status = STATUS_META[agent.status];
  const StatusIcon = status.icon;

  return (
    <div className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-body-sm text-muted transition-colors duration-[120ms] hover:text-brand-strong"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to dashboard
      </Link>

      {/* Header — identidade + wallet, saldo e data de conexão */}
      <header className="mt-6 rounded-lg border border-border bg-surface-raised p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-soft">
              <Bot className="h-6 w-6 text-brand-strong" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-h2">{agent.name}</h1>
                <Badge tone={status.tone}>
                  <StatusIcon className="h-3 w-3" />
                  {status.label}
                </Badge>
              </div>
              <p className="mt-1 text-body-sm text-muted">{agent.type}</p>
            </div>
          </div>

          <dl className="flex flex-wrap items-start gap-x-10 gap-y-4">
            <HeaderFact label="Balance">
              <span className="font-mono text-mono-md font-medium tabular-nums">
                {formatHbar(agent.balanceHbar)}
              </span>
            </HeaderFact>

            <HeaderFact label="Protected wallet">
              {agent.walletInfo ? (
                <a
                  href={`https://hashscan.io/testnet/account/${agent.walletInfo.address}`}
                  target="_blank"
                  rel="noreferrer"
                  title={agent.walletInfo.address}
                  className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-brand-strong underline-offset-4 hover:underline"
                >
                  {truncateAddress(agent.walletInfo.address)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span
                  className="font-mono text-mono-sm text-subtle"
                  title="Provisioned by the backend once protection is active"
                >
                  —
                </span>
              )}
            </HeaderFact>

            {agent.walletInfo && (
              <HeaderFact label="Threshold">
                <span className="font-mono text-mono-sm">
                  {agent.walletInfo.threshold}
                </span>
              </HeaderFact>
            )}

            <HeaderFact label="Connected">
              <span className="font-mono text-mono-sm text-muted">
                {formatDateTime(agent.createdAt)}
              </span>
            </HeaderFact>
          </dl>
        </div>
      </header>

      {/* Tabs */}
      <nav
        className="mt-8 flex gap-1 border-b border-border"
        aria-label="Agent sections"
      >
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-body-sm transition-colors duration-[120ms]",
              tab === t
                ? "border-brand font-semibold text-foreground"
                : "border-transparent text-muted hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </nav>

      <div className="mt-8">
        {tab === "Overview" && (
          <OverviewTab agent={agent} activity={activity} />
        )}
        {tab === "Policy" && <PolicyTab agent={agent} />}
        {tab === "Settings" && (
          <SettingsTab
            agent={agent}
            onRevealed={() =>
              setAgent((a) => ({ ...a, status: "compromised" }))
            }
          />
        )}
      </div>
    </div>
  );
}

function HeaderFact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="font-mono text-overline uppercase text-muted">{label}</dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function OverviewTab({
  agent,
  activity,
}: {
  agent: AgentDetail;
  activity: ActivityEntry[];
}) {
  const [period, setPeriod] = useState<StatsPeriod>(30);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    let mounted = true;
    getDashboardStats(period, agent.id).then((s) => {
      if (mounted) setStats(s);
    });
    return () => {
      mounted = false;
    };
  }, [period, agent.id]);

  return (
    <div className="space-y-10">
      <section>
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-overline uppercase text-subtle">
            Overview
          </p>
          <PeriodFilter value={period} onChange={setPeriod} />
        </div>
        <div className="mt-3">
          {stats === null ? <StatStripSkeleton /> : <StatStrip stats={stats} />}
        </div>
      </section>

      <section>
        <h2 className="text-h3">Logs</h2>
        <p className="mt-1 text-body-sm text-muted">
          Every decision for {agent.name} — approved or denied — indexed via
          The Graph.
        </p>
        <div className="mt-5">
          {activity.length === 0 ? (
            <p className="rounded-md bg-info-soft px-4 py-3 text-body-sm text-info">
              No activity yet for this agent.
            </p>
          ) : (
            <ActivityTable entries={activity} />
          )}
        </div>
      </section>

      {agent.capabilities.length > 0 && (
        <section>
          <h2 className="text-h4">Capabilities</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {agent.capabilities.map((c) => (
              <li
                key={c}
                className="flex items-center gap-2 rounded-md border border-border bg-surface-raised px-3 py-1.5 text-body-sm"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-strong" />
                {CAPABILITY_LABELS[c]}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function PolicyTab({ agent }: { agent: AgentDetail }) {
  if (!agent.policy) {
    return (
      <p className="rounded-md bg-info-soft px-4 py-3 text-body-sm text-info">
        No policy attached yet. Finish the Protect Agent wizard to create one.
      </p>
    );
  }

  return (
    <section className="rounded-lg bg-surface p-6 shadow-md">
      <h2 className="text-h4">Active policy</h2>
      <p className="mt-1 text-body-sm text-muted">
        Field names are placeholders until the policy schema is defined with
        the backend team.
      </p>
      <dl className="mt-4">
        <PolicyRow label="policyHash">
          <span className="font-mono text-mono-sm" title={agent.policy.policyHash}>
            {truncateAddress(agent.policy.policyHash)}
          </span>
        </PolicyRow>
        {Object.entries(agent.policy.fields).map(([key, value]) => (
          <PolicyRow key={key} label={key}>
            <span className="font-mono text-mono-sm">{value || "—"}</span>
          </PolicyRow>
        ))}
      </dl>
    </section>
  );
}

function PolicyRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border py-2.5 last:border-0">
      <dt className="shrink-0 text-label text-muted">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

function SettingsTab({
  agent,
  onRevealed,
}: {
  agent: AgentDetail;
  onRevealed: () => void;
}) {
  const [revealOpen, setRevealOpen] = useState(false);
  const alreadyCompromised = agent.status === "compromised";

  return (
    <div className="space-y-5">
      <section className="rounded-lg bg-surface p-6 shadow-md">
        <h2 className="text-h4">Agent settings</h2>
        <p className="mt-1 text-body-sm text-muted">
          Renaming, endpoint changes and capability edits are handled by the
          backend — wired here once those endpoints exist.
        </p>
      </section>

      <section className="rounded-lg border border-danger/25 bg-danger-soft/40 p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-soft">
            <TriangleAlert className="h-5 w-5 text-danger" />
          </span>
          <div>
            <h2 className="text-h4 text-danger">Danger zone</h2>
            <p className="mt-1 max-w-[64ch] text-body-sm text-muted">
              Revealing the AEGIS co-signer private key permanently removes
              this agent’s protection. {agent.name} will no longer be able to
              operate through AEGIS, and you’ll have to connect a new agent to
              restore it. This cannot be undone.
            </p>
          </div>
        </div>

        <Button
          variant="destructive"
          className="mt-5"
          onClick={() => setRevealOpen(true)}
          disabled={alreadyCompromised}
        >
          <ShieldOff className="h-4 w-4" />
          Reveal AEGIS private key
        </Button>

        <p className="mt-2 text-caption text-subtle">
          {alreadyCompromised
            ? "The key for this agent has already been revealed — its protection is revoked."
            : "Protected by a two-factor check and a typed confirmation."}
        </p>
      </section>

      <RevealKeyDialog
        agent={agent}
        open={revealOpen}
        onClose={() => setRevealOpen(false)}
        onRevealed={onRevealed}
      />
    </div>
  );
}
