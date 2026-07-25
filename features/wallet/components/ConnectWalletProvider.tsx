"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ConnectModal } from "./ConnectModal";

export type WalletId = "metamask" | "walletconnect" | "coinbase";
type Status = "disconnected" | "connecting" | "connected";

const SESSION_KEY = "aegis.mock-session";
const MOCK_ADDRESS = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";

/* Sessão mock persistida em localStorage para sobreviver à troca de rota. */
const listeners = new Set<() => void>();

function readSession() {
  return localStorage.getItem(SESSION_KEY);
}

function readServerSession() {
  return null;
}

function writeSession(value: string | null) {
  if (value) localStorage.setItem(SESSION_KEY, value);
  else localStorage.removeItem(SESSION_KEY);
  listeners.forEach((notify) => notify());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

interface ConnectWalletContextValue {
  status: Status;
  address: string | null;
  openModal: () => void;
  closeModal: () => void;
  connect: (wallet: WalletId) => void;
  disconnect: () => void;
}

const ConnectWalletContext = createContext<ConnectWalletContextValue | null>(
  null,
);

export function useConnectWallet() {
  const ctx = useContext(ConnectWalletContext);
  if (!ctx) {
    throw new Error("useConnectWallet must be used within ConnectWalletProvider");
  }
  return ctx;
}

export function ConnectWalletProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const address = useSyncExternalStore(subscribe, readSession, readServerSession);
  const [connecting, setConnecting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openModal = useCallback(() => setModalOpen(true), []);

  const closeModal = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setConnecting(false);
    setModalOpen(false);
  }, []);

  const connect = useCallback(
    (wallet: WalletId) => {
      void wallet; // reservado para a conexão real (wagmi) na fase de app
      setConnecting(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      // Mock: latência artificial no lugar da extensão real.
      timerRef.current = setTimeout(() => {
        writeSession(MOCK_ADDRESS);
        setConnecting(false);
        // Mostra o sucesso por um instante e segue para o dashboard.
        timerRef.current = setTimeout(() => {
          router.push("/dashboard");
          setModalOpen(false);
        }, 900);
      }, 1100);
    },
    [router],
  );

  const disconnect = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setConnecting(false);
    writeSession(null);
    router.push("/");
  }, [router]);

  const status: Status = connecting
    ? "connecting"
    : address
      ? "connected"
      : "disconnected";

  const value = useMemo(
    () => ({ status, address, openModal, closeModal, connect, disconnect }),
    [status, address, openModal, closeModal, connect, disconnect],
  );

  return (
    <ConnectWalletContext.Provider value={value}>
      {children}
      <ConnectModal open={modalOpen} />
    </ConnectWalletContext.Provider>
  );
}
