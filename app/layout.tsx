import type { Metadata } from "next";
import "./globals.css";
import "./simple-pages.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://qr.abokhaled.tech"),
  title: "كيو آر بالعربي | كل نشاطك في كود واحد",
  description: "أنشئ صفحة واحدة تجمع وسائل التواصل وأرقام الاتصال وموقع نشاطك التجاري مع QR Code ديناميكي. ابدأ مجانًا لمدة 30 يومًا.",
  alternates: { canonical: "https://qr.abokhaled.tech" },
  openGraph: {
    title: "كيو آر بالعربي | كل نشاطك في كود واحد",
    description: "صفحة واحدة لنشاطك التجاري وQR Code واحد لعملائك.",
    url: "https://qr.abokhaled.tech",
    siteName: "كيو آر بالعربي",
    locale: "ar_AR",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
