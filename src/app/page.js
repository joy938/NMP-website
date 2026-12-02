import Link from 'next/link';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import UpcomingPuja from '../components/UpcomingPuja';

export default function Home() {
  const FACEBOOK_GROUP_LINK = "https://www.facebook.com/share/g/18qkaaH1Nw/";
  const MESSENGER_GROUP_LINK = "https://m.me/j/YEaDiAW7fWW_VYHH";
  const WHATSAPP_GROUP_LINK = "https://chat.whatsapp.com/BvN5tcgY2rW2Xl2kmem1Tl";

  return (
    <div className="pb-20 md:pb-0">
      <Navbar />
      <Banner />
      <UpcomingPuja />

      {/* পাড়ার সামাজিক যোগাযোগ সেকশন */}
      <section className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white border border-gray-200 rounded-3xl p-6 md:p-8 shadow-sm text-center">
          <span className="text-2xl block mb-2">🤝</span>
          <h3 className="text-xl md:text-2xl font-bold text-gray-800">
            নবীন মহাজন পাড়ার সাথে যুক্ত থাকুন
          </h3>
          <p className="text-xs md:text-sm text-gray-500 mt-1 max-w-md mx-auto">
            পাড়ার যেকোনো অনুষ্ঠান, জরুরি তথ্য ও সমাজকল্যাণমূলক আলোচনার জন্য আমাদের অফিশিয়াল গ্রুপগুলোতে যুক্ত হোন।
          </p>

          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <a
              href={FACEBOOK_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-2"
            >
              <span>👥</span> ফেসবুক গ্রুপ
            </a>

            <a
              href={MESSENGER_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0084FF] hover:bg-[#0073e6] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-2"
            >
              <span>⚡</span> মেসেঞ্জার গ্রুপ
            </a>

            <a
              href={WHATSAPP_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition flex items-center gap-2"
            >
              <span>💬</span> হোয়াটসঅ্যাপ গ্রুপ
            </a>
          </div>
        </div>
      </section>

      {/* মোবাইল ইউজারদের জন্য ফিক্সড বটম নেভিগেশন বার (৫টি অপশন) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-1 py-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
      >
        <div className="grid grid-cols-5 gap-0.5 max-w-md mx-auto">
          <Link
            href="/"
            className="flex flex-col items-center justify-center py-1 rounded-xl text-red-800 bg-amber-50 font-bold"
          >
            <span className="text-base leading-none">🏠</span>
            <span className="text-[10px] mt-1 tracking-tight">হোম</span>
          </Link>
          <Link
            href="/pronami"
            className="flex flex-col items-center justify-center py-1 rounded-xl text-stone-600 hover:text-red-800 active:bg-stone-100 font-medium"
          >
            <span className="text-base leading-none">🪙</span>
            <span className="text-[10px] mt-1 tracking-tight">প্রণামী</span>
          </Link>
          <Link
            href="/expenses"
            className="flex flex-col items-center justify-center py-1 rounded-xl text-stone-600 hover:text-red-800 active:bg-stone-100 font-medium"
          >
            <span className="text-base leading-none">🧾</span>
            <span className="text-[10px] mt-1 tracking-tight">খরচ</span>
          </Link>
          <Link
            href="/sangha"
            className="flex flex-col items-center justify-center py-1 rounded-xl text-stone-600 hover:text-red-800 active:bg-stone-100 font-medium"
          >
            <span className="text-base leading-none">🤝</span>
            <span className="text-[10px] mt-1 tracking-tight">সংঘ</span>
          </Link>
          <Link
            href="/gallery"
            className="flex flex-col items-center justify-center py-1 rounded-xl text-stone-600 hover:text-red-800 active:bg-stone-100 font-medium"
          >
            <span className="text-base leading-none">📸</span>
            <span className="text-[10px] mt-1 tracking-tight">গ্যালারি</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}