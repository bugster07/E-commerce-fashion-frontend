
import "./globals.css";
import { Manrope } from "next/font/google";
import { TenantProvider } from "../lib/tenant/TenantContext";
import GoogleAuthProvider from "../components/GoogleAuthProvider";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "Styla – Fashion for everyone",
  description: "Fashion that defines you. Discover your style with Styla.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={manrope.className}>
        <GoogleAuthProvider>
          <TenantProvider>{children}</TenantProvider>
        </GoogleAuthProvider>
      </body>
    </html>
  );
}
