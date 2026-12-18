import type { Metadata } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Bora Pedir — Cardápio Digital 3D para Hamburguerias",
    template: "%s | Bora Pedir",
  },
  description:
    "Plataforma multitenant de cardápio digital interativo em 3D para hamburguerias artesanais, com pedidos direto no WhatsApp.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`${bricolage.variable} ${jakarta.variable}`}
    >
      <body className="min-h-dvh antialiased selection:bg-[rgba(232,93,42,0.35)] selection:text-[var(--text-primary)]">
        {children}
      </body>
    </html>
  );
}
