import "./globals.css";
import { TRPCReactProvider } from "@/trpc/react";
import AuthProvider from "@/app/_components/AuthProvider";
import { ThemeProvider } from "next-themes";

export const metadata = {
  title: "AI Career Counselor",
  description: "Your personal AI guide for career advice.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange={false} // Set to false to allow our custom transitions
        >
          <AuthProvider>
            <TRPCReactProvider>{children}</TRPCReactProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}