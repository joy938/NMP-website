import { Geist, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import MobileBottomNav from "@/components/MobileBottomNav";
import ParaBot from "@/components/ParaBot";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const viewport = {
  themeColor: "#b91c1c",
  width: "device-width",
  initialScale: 1,
};

export const metadata = {
  metadataBase: new URL("https://nmp-website.netlify.app"),
  title: " | নবীন মহাজন পাড়া | ",
  description: "নবজাগরণ একতা সংঘ — পূজার সময়সূচী, প্রণামী, মাসিক চাঁদা, ব্যয়ের হিসাব ও স্মরণিকা।",
  openGraph: {
    title: "🪔 নবীন মহাজন পাড়া ",
    description: "পূজার সময়সূচী, প্রণামী, মাসিক চাঁদা ও খরচের লাইভ হিসাব দেখুন এক ক্লিকেই!",
    url: "https://nmp-website.netlify.app",
    siteName: "নবীন মহাজন পাড়া",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "নবীন মহাজন পাড়া ও নবজাগরণ একতা সংঘ লোগো",
      },
    ],
    locale: "bn_BD",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "🪔 নবীন মহাজন পাড়া ",
    description: "পূজার সময়সূচী, প্রণামী, মাসিক চাঁদা ও খরচের লাইভ হিসাব দেখুন এক ক্লিকেই!",
    images: ["/logo.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${geistSans.variable} ${hindSiliguri.variable} antialiased`}>
      <body className="min-h-screen flex flex-col justify-between text-gray-800 font-[family-name:var(--font-hind-siliguri),var(--font-geist-sans),sans-serif]">
        <ServiceWorkerRegister />

        <div className="flex-1">
          {children}
        </div>

        <footer className="text-center pt-6 pb-24 md:pb-6 text-xs text-gray-500 border-t border-gray-200 bg-white mt-12 print:hidden">
          <p className="font-medium text-gray-600">
            Designed & Developed by <span className="font-bold text-red-700">Joy Dey</span>
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            © ২০২৬ নবীন মহাজন পাড়া • সর্বস্বত্ব সংরক্ষিত
          </p>
        </footer>

        <MobileBottomNav />
        <ParaBot />
      </body>
    </html>
  );
}