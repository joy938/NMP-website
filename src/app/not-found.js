import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white/95 rounded-3xl border-2 border-amber-300 shadow-xl p-7 sm:p-9 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-700 to-amber-500 p-0.5 shadow-md">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
              <img
                src="/logo.png"
                alt="নবীন মহাজন পাড়া"
                className="w-12 h-12 object-contain"
              />
            </div>
          </div>

          <h1 className="text-6xl sm:text-7xl font-black tracking-tight bg-gradient-to-r from-red-700 via-red-600 to-amber-500 bg-clip-text text-transparent">
            404
          </h1>

          <h2 className="mt-3 text-lg sm:text-xl font-extrabold text-gray-800">
            উফ! এই পেজটি খুঁজে পাওয়া যায়নি
          </h2>

          <p className="mt-2 text-xs sm:text-sm text-gray-600 leading-relaxed">
            আপনি যে লিংকটিতে এসেছেন তা হয়তো ভুল অথবা এই নামে ওয়েবসাইটে কোনো পেজ নেই।
          </p>

          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-gradient-to-r from-red-700 to-amber-600 hover:from-red-800 hover:to-amber-700 text-white font-bold text-sm px-6 py-3 rounded-2xl shadow-md transition active:scale-95"
            >
              <span>হোম পেজে ফিরে যান</span>
              <span>→</span>
            </Link>
          </div>

          <div className="mt-6 pt-5 border-t border-amber-100 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold">
            <Link
              href="/schedule"
              className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-red-800 border border-amber-200 transition"
            >
              পূজার সময়সূচী
            </Link>
            <Link
              href="/pronami"
              className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-red-800 border border-amber-200 transition"
            >
              পূজার প্রণামী
            </Link>
            <Link
              href="/play"
              className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-red-800 border border-amber-200 transition"
            >
              খেলার আসর
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}