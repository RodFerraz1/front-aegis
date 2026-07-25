/** Formatadores de dado técnico — única fonte (design-system.md §13.1). */

/** Padrão 6+4 do design system: `0x71C7…976F`. */
export function truncateAddress(address: string) {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

/** Valores em HBAR sempre em mono com o símbolo ℏ. */
export function formatHbar(amount: number) {
  return `${amount.toFixed(2)} ℏ`;
}

/** ISO → `Jul 24 · 09:14`, formato único usado no audit log. */
export function formatDateTime(iso: string) {
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const time = d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return `${date} · ${time}`;
}
