import type { Metadata } from "next";
import { Fraunces, Inter, Source_Sans_3 } from "next/font/google";
import { AmbientCanvas } from "@/components/ambient-canvas";
import { Providers } from "@/components/providers";
import { SetupScreen } from "@/components/setup-screen";
import { isAppConfigured, missingConfigKeys } from "@/lib/config";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-sans",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-dashboard",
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
    <html
      lang="en"
      className={`${sourceSans.variable} ${fraunces.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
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
