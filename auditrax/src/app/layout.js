import "./globals.css";
import { RouteLoadingBar } from "@/components/layout/RouteLoadingBar";
import { StartupLoader } from "@/components/ui/startup-loader";
import Providers from "./providers";

export const metadata = {
  title: "Auditrax",
  description:
    "Auditrax is an AI-powered compliance platform for SOC 2, ISO 27001, GDPR, and custom standards.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <Providers>
          <StartupLoader />
          <RouteLoadingBar />
          {children}
        </Providers>
      </body>
    </html>
  );
}


