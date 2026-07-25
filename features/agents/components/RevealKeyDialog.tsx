"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, ShieldOff, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { revealAegisKey } from "@/lib/api/agents";
import type { AgentDetail } from "@/lib/types/aegis";

type Stage = "warn" | "confirm" | "revealed";

/**
 * Fluxo de exposição da chave do co-signer AEGIS. Deliberadamente hostil:
 * a ação derruba a proteção do agente para sempre (§2.5 da arquitetura).
 *
 * O passo de 2FA está montado mas não validado — o backend confere o código
 * quando o endpoint existir. Ver TODO(backend) em lib/api/agents.ts.
 */
export function RevealKeyDialog({
  agent,
  open,
  onClose,
  onRevealed,
}: {
  agent: AgentDetail;
  open: boolean;
  onClose: () => void;
  onRevealed: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [stage, setStage] = useState<Stage>("warn");
  const [code, setCode] = useState("");
  const [typedName, setTypedName] = useState("");
  const [busy, setBusy] = useState(false);
  const [privateKey, setPrivateKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function reset() {
    setStage("warn");
    setCode("");
    setTypedName("");
    setPrivateKey(null);
    setCopied(false);
    setBusy(false);
  }

  function handleClose() {
    reset();
    onClose();
  }

  const codeValid = /^\d{6}$/.test(code);
  const nameValid = typedName.trim() === agent.name;

  async function handleReveal() {
    setBusy(true);
    const { privateKey: key } = await revealAegisKey(agent.id, code);
    setPrivateKey(key);
    setStage("revealed");
    setBusy(false);
    onRevealed();
  }

  async function handleCopy() {
    if (!privateKey) return;
    await navigator.clipboard.writeText(privateKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      className="m-auto w-[min(560px,calc(100vw-32px))] rounded-xl bg-surface-raised p-8 text-foreground shadow-xl backdrop:bg-foreground/40 backdrop:backdrop-blur-sm"
    >
      {stage !== "revealed" && (
        <button
          onClick={handleClose}
          aria-label="Close dialog"
          className="absolute right-6 top-6 flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors duration-[120ms] hover:bg-brand-soft hover:text-brand-strong"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {/* Passo 1 — consequência */}
      {stage === "warn" && (
        <>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft">
            <TriangleAlert className="h-6 w-6 text-danger" />
          </span>
          <h2 className="mt-5 text-h3">Reveal the AEGIS private key?</h2>
          <p className="mt-3 text-body-sm text-muted">
            Read this carefully. Revealing the co-signer key is permanent and
            cannot be undone.
          </p>

          <ul className="mt-5 space-y-2.5">
            {[
              `${agent.name} stops being protected by AEGIS immediately.`,
              "The agent can no longer execute anything through the platform.",
              "To get protection back you must connect a new agent from scratch.",
              "Existing decision receipts stay auditable, but no new ones are produced.",
            ].map((line) => (
              <li
                key={line}
                className="flex items-start gap-2.5 text-body-sm text-muted"
              >
                <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex justify-end gap-3">
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => setStage("confirm")}>
              I understand — continue
            </Button>
          </div>
        </>
      )}

      {/* Passo 2 — 2FA + confirmação por digitação */}
      {stage === "confirm" && (
        <>
          <h2 className="text-h3">Confirm it’s you</h2>
          <p className="mt-2 text-body-sm text-muted">
            This is the last step before {agent.name} loses AEGIS protection.
          </p>

          <div className="mt-6">
            <label htmlFor="twofa" className="text-label">
              Two-factor code
            </label>
            <input
              id="twofa"
              value={code}
              onChange={(e) =>
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              className="mt-2 h-11 w-full rounded-md border border-border bg-surface-raised px-3 text-center font-mono text-mono-md tracking-[0.4em] outline-none transition-colors duration-[120ms] focus:border-brand"
            />
            <p className="mt-1.5 text-caption text-subtle">
              6-digit code from your authenticator. Not verified yet — 2FA is
              enforced by the backend once wired.
            </p>
          </div>

          <div className="mt-5">
            <label htmlFor="confirm-name" className="text-label">
              Type <span className="font-mono">{agent.name}</span> to confirm
            </label>
            <input
              id="confirm-name"
              value={typedName}
              onChange={(e) => setTypedName(e.target.value)}
              placeholder={agent.name}
              className="mt-2 h-10 w-full rounded-md border border-border bg-surface-raised px-3 text-body-sm outline-none transition-colors duration-[120ms] focus:border-brand"
            />
          </div>

          <div className="mt-8 flex items-center justify-end gap-3">
            {busy && (
              <span
                role="status"
                className="flex items-center gap-2 font-mono text-mono-sm text-muted"
              >
                <Loader2 className="h-4 w-4 animate-spin" />
                Revoking protection…
              </span>
            )}
            <Button variant="secondary" onClick={() => setStage("warn")}>
              Back
            </Button>
            <Button
              variant="destructive"
              onClick={handleReveal}
              disabled={!codeValid || !nameValid || busy}
            >
              Reveal key & revoke protection
            </Button>
          </div>
        </>
      )}

      {/* Passo 3 — chave exposta */}
      {stage === "revealed" && privateKey && (
        <>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft">
            <ShieldOff className="h-6 w-6 text-danger" />
          </span>
          <h2 className="mt-5 text-h3">Protection revoked</h2>
          <p className="mt-2 text-body-sm text-muted">
            {agent.name} is no longer protected by AEGIS. Store this key
            somewhere safe — it won’t be shown again.
          </p>

          <div className="mt-5 rounded-lg border border-danger/25 bg-danger-soft/40 p-4">
            <p className="font-mono text-overline uppercase text-danger">
              AEGIS co-signer private key
            </p>
            <p className="mt-2 break-all font-mono text-mono-sm">{privateKey}</p>
            <button
              onClick={handleCopy}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-body-sm font-medium text-brand-strong transition-opacity duration-[120ms] hover:opacity-80"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy key
                </>
              )}
            </button>
          </div>

          <p className="mt-4 text-caption text-subtle">
            Mock value — the real key is produced by the backend HSM path.
          </p>

          <div className="mt-8 flex justify-end">
            <Button onClick={handleClose}>Done</Button>
          </div>
        </>
      )}
    </dialog>
  );
}
