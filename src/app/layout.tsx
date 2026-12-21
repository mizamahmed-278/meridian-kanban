import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meridian | Kanban Board",
  description: "Focused five-column Kanban board for fast team execution.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#F6F7F9] text-[#0F172A] font-sans selection:bg-indigo-100 selection:text-indigo-950">
        {children}
      </body>
    </html>
  );
}
