import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = {
  title: "Mano AI — One interface for intelligent AI",
  description: "Discover and connect to capable AI models through one clean, developer-first interface.",
  applicationName: "Mano AI"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </ThemeProvider>
  </body></html>;
}