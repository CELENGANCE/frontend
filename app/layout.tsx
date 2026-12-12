import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import QueryProvider from "@/providers/QueryProvider";

export const metadata: Metadata = {
  title: "Celengance | Financial clarity",
  description: "Personal finance dashboard untuk hidup yang lebih terencana.",
  icons: {
    icon: "/images/Vector@2x.webp",
    shortcut: "/images/Vector@2x.webp",
    apple: "/images/Vector@2x.webp",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="font-sans antialiased" suppressHydrationWarning>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
