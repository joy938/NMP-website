'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

function NavIcon({ id, isActive }) {
  const cls = 'w-5 h-5 transition-transform duration-300';

  if (id === 'home') {
    return (
      <svg viewBox="0 0 24 24" className={`${cls} ${isActive ? 'scale-110' : ''}`} fill={isActive ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5z" />
      </svg>
    );
  }
  if (id === 'pronami') {
    return (
      <svg viewBox="0 0 24 24" className={`${cls} ${isActive ? 'scale-110' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M9.5 9.5c0-1.1 1.1-2 2.5-2s2.5.9 2.5 2c0 1.3-1.2 1.8-2.5 2.3-1.3.5-2.5 1-2.5 2.4 0 1.1 1.1 2 2.5 2s2.5-.9 2.5-2" />
        <path d="M12 6.2v1.3M12 16.5v1.3" />
      </svg>
    );
  }
  if (id === 'expenses') {
    return (
      <svg viewBox="0 0 24 24" className={`${cls} ${isActive ? 'scale-110' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21V4a1 1 0 0 1 1-1z" />
        <path d="M9 8h6M9 12h6M9 16h4" />
      </svg>
    );
  }
  if (id === 'sangha') {
    return (
      <svg viewBox="0 0 24 24" className={`${cls} ${isActive ? 'scale-110' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3.2" />
        <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" />
        <circle cx="16.8" cy="9.2" r="2.5" />
        <path d="M16.5 14.5c2.3.3 4 1.9 4 4.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={`${cls} ${isActive ? 'scale-110' : ''}`} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="M21 15l-4.5-4.5L7 20" />
    </svg>
  );
}

export default function MobileBottomNav() {
  const pathname = usePathname();

  const items = [
    { id: 'home', name: 'হোম', href: '/' },
    { id: 'pronami', name: 'প্রণামী', href: '/pronami' },
    { id: 'expenses', name: 'খরচ', href: '/expenses' },
    { id: 'sangha', name: 'সংঘ', href: '/sangha' },
    { id: 'gallery', name: 'গ্যালারি', href: '/gallery' },
  ];

  const checkActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const activeIndex = items.findIndex((item) => checkActive(item.href));

  return (
    <div className="md:hidden fixed bottom-3 inset-x-3 z-40 pointer-events-none print:hidden">
      <nav
        aria-label="Mobile Quick Navigation"
        className="pointer-events-auto relative max-w-md mx-auto bg-neutral-950/95 rounded-full border border-neutral-800 shadow-[0_10px_28px_rgba(0,0,0,0.45)] overflow-hidden px-2"
      >
        <div className="relative grid grid-cols-5 items-center h-15">
          {/* নিচের সূক্ষ্ম লাল বর্ডার লাইন */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-red-600/60 to-transparent pointer-events-none"
          />

          {/* স্লাইডিং লাল ঢেউ (Glowing Red Wave Indicator) */}
          {activeIndex !== -1 && (
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/5 transition-transform duration-300 ease-out pointer-events-none flex items-end justify-center"
              style={{ transform: `translateX(${activeIndex * 100}%)` }}
            >
              <div className="relative w-full h-full flex items-end justify-center">
                <div
                  className="absolute inset-0 opacity-60"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 42%, rgba(239,68,68,0.55) 0%, rgba(239,68,68,0.16) 45%, transparent 72%)',
                  }}
                />
                <svg
                  viewBox="0 0 100 58"
                  preserveAspectRatio="none"
                  className="w-[130%] h-full overflow-visible drop-shadow-[0_0_6px_rgba(239,68,68,0.95)]"
                >
                  <defs>
                    <linearGradient id="nmpRedWaveFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(239, 68, 68, 0.34)" />
                      <stop offset="100%" stopColor="rgba(239, 68, 68, 0.04)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M -18 57 C 10 57, 22 6, 50 6 C 78 6, 90 57, 118 57 Z"
                    fill="url(#nmpRedWaveFill)"
                  />
                  <path
                    d="M -18 56.5 C 10 56.5, 22 6, 50 6 C 78 6, 90 56.5, 118 56.5"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          )}

          {items.map((item) => {
            const isActive = checkActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative z-10 flex flex-col items-center justify-center h-full transition-colors duration-300 active:scale-95 ${
                  isActive
                    ? 'text-red-500 font-bold'
                    : 'text-neutral-200 hover:text-white font-medium'
                }`}
              >
                <NavIcon id={item.id} isActive={isActive} />
                <span className="text-[10px] mt-1 tracking-tight">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}