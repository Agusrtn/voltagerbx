import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VOLTAGE — TV, PLAY & Entertainment",
  description: "VOLTAGE TV y VOLTAGE PLAY. Una nueva forma de vivir el entretenimiento.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es"><body>{children}</body></html>;
}