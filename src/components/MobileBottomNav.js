'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileBottomNav() {
  const pathname = usePathname();

  const items = [
    { name: 'হোম', href: '/', icon: '🏠' },
    { name: 'প্রণামী', href: '/pronami', icon: '🪙' },
    { name: 'খরচ', href: '/expenses', icon: '🧾' },
    { name: 'সংঘ', href: '/sangha', icon: '🤝' },
    { name: 'গ্যালারি', href: '/gallery', icon: '📸' },
  ];

  const checkActive = (href) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-1 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] print:hidden"
    >
      <div className="grid grid-cols-5 gap-0.5 max-w-md mx-auto">
        {items.map((item) => {
          const isActive = checkActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 rounded-xl transition ${
                isActive
                  ? 'text-red-800 bg-amber-50 font-bold'
                  : 'text-stone-600 hover:text-red-800 active:bg-stone-100 font-medium'
              }`}
            >
              <span className="text-base leading-none">{item.icon}</span>
              <span className="text-[10px] mt-1 tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}