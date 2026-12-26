import LoginSuccessToast from "@/components/shared/LoginSuccessToast";
import LogoutSuccessToast from "@/components/shared/LogoutSuccessToast";
import type { Metadata, Viewport } from "next";
import { DM_Sans, Geist, Geist_Mono, Syne } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DPI Programming Club",
    template: "%s · DPI Programming Club",
  },
  description:
    "DPI Programming Club — projects, tasks, tests, sectors, and community for builders.",
};

// The app is always dark, so use the login page background color
export const viewport: Viewport = {
  themeColor: "#060d0c",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${syne.variable} ${dmSans.variable} min-h-screen bg-background font-sans text-foreground antialiased selection:bg-emerald-400/30 selection:text-white`}
      >
        {children}

        <Toaster
          position="bottom-right"
          richColors
          theme="dark"
          toastOptions={{
            classNames: {
              toast:
                "rounded-xl border border-white/10 bg-[#0b1714] text-white shadow-lg shadow-black/60",
              title: "font-medium",
              description: "text-slate-400",
              success: "border-emerald-400/30",
              error: "border-red-400/40",
            },
          }}
        />

        <LoginSuccessToast />
        <LogoutSuccessToast />
      </body>
    </html>
  );
}