import type { Metadata } from "next";
import { Manrope, JetBrains_Mono } from "next/font/google";
import { ConnectWalletProvider } from "@/features/wallet/components/ConnectWalletProvider";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AEGIS — A safety layer for agents that move value",
  description:
    "AEGIS wraps AI agents in a protected Safe wallet. Policy, TEE-verified decisions, and AEGIS co-signature must all line up — or nothing executes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col">
        <ConnectWalletProvider>{children}</ConnectWalletProvider>
      </body>
    </html>
  );
}
