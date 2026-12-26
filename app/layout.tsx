import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AmbientCanvas } from "@/components/ambient-canvas";
import { Providers } from "@/components/providers";
import { SetupScreen } from "@/components/setup-screen";
import { isAppConfigured, missingConfigKeys } from "@/lib/config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "LendLoop",
  description: "Borrow what you need. Lend what you don't.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const configured = isAppConfigured();

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AmbientCanvas />
        <div className="app-frame">
          {configured ? (
            <Providers>{children}</Providers>
          ) : (
            <SetupScreen missingKeys={missingConfigKeys()} />
          )}
        </div>
      </body>
    </html>
  );
}
