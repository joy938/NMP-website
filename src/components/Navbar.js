'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const FEEDBACK_FORM_LINK = 'https://forms.gle/ecekat2Lqb7kVv3ZA';

const NAV_LINKS = [
  { name: 'হোম', href: '/' },
  { name: 'পূজার সময়সূচী', href: '/schedule' },
  { name: 'সংঘের বিবরণ', href: '/sangha' },
  { name: 'পূজার প্রণামী', href: '/pronami' },
  { name: 'পূজার খরচ', href: '/expenses' },
  { name: 'গ্যালারি', href: '/gallery' },
  { name: 'স্মরণিকা', href: '/smaranika' },
  { name: 'খেলা', href: '/play' },
];

const checkActive = (pathname, href) =>
  href === '/' ? pathname === '/' : pathname.startsWith(href);

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <nav className="bg-red-700/85 backdrop-blur-md border-b border-amber-400/50 text-white shadow-md sticky top-0 z-50 print:hidden">
      <div className="max-w-6xl mx-auto px-4 flex justify-between items-center h-16 relative">
        {/* মোবাইলের স্পেস */}
        <div className="w-10 md:hidden"></div>

        {/* মাঝখানে পাড়ার নাম */}
        <Link
          href="/"
          className="font-bold text-base sm:text-lg md:text-2xl tracking-wide whitespace-nowrap md:static absolute left-1/2 -translate-x-1/2 md:translate-x-0 hover:text-yellow-200 transition"
        >
          নবীন মহাজন পাড়া
        </Link>

        {/* ল্যাপটপ/ডেস্কটপ মেনু */}
        <div className="hidden md:flex items-center space-x-1 lg:space-x-2 text-sm">
          {NAV_LINKS.map((link) => {
            const isActive = checkActive(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2.5 py-1.5 rounded-lg transition duration-200 ${
                  isActive
                    ? 'text-yellow-300 font-bold bg-red-800/90 border-b-2 border-yellow-300 shadow-inner'
                    : 'text-white/90 hover:text-yellow-300 hover:bg-red-800/40 font-medium'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* মোবাইল মেনু বাটন */}
        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="p-2 text-2xl focus:outline-none cursor-pointer"
            aria-label="Toggle Menu"
            aria-expanded={isOpen}
          >
            {isOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* মোবাইল ড্রপডাউন মেনু (ডানপাশের নির্ধারিত অংশে ফ্লোটিং কার্ড) */}
      {isOpen && (
        <>
          <div
            onClick={() => setIsOpen(false)}
            className="md:hidden fixed inset-0 top-16 z-40 bg-black/25 backdrop-blur-[2px]"
          />

          <div className="md:hidden absolute right-3 top-[68px] z-50 w-56 bg-red-800/90 backdrop-blur-xl border border-amber-400/40 rounded-2xl p-2.5 text-sm shadow-2xl max-h-[75vh] overflow-y-auto">
            <div className="space-y-1">
              {NAV_LINKS.map((link) => {
                const isActive = checkActive(pathname, link.href);

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`block py-2 px-3 rounded-xl transition text-xs sm:text-sm ${
                      isActive
                        ? 'bg-red-950/75 text-yellow-300 font-bold border-l-4 border-yellow-400'
                        : 'text-white/95 hover:text-yellow-300 hover:bg-red-700/60 font-medium'
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </div>

            {/* শুধুমাত্র মোবাইলের জন্য নিচে অভিযোগ / পরামর্শ অপশন */}
            <div className="mt-2.5 pt-2.5 border-t border-amber-400/30">
              <a
                href={FEEDBACK_FORM_LINK}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/40 text-amber-200 font-bold text-xs transition active:scale-95"
              >
                <span>💬</span> অভিযোগ / পরামর্শ
              </a>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}