'use client';
import { useState } from 'react';
import Navbar from '../components/Navbar';
import Banner from '../components/Banner';
import UpcomingPuja from '../components/UpcomingPuja';
import TodaySmaranikaCard from '../components/TodaySmaranikaCard';
import NewYearPopup from '../components/NewYearPopup';
import FeedbackModal from '../components/FeedbackModal';

export default function Home() {
  const FACEBOOK_GROUP_LINK = "https://www.facebook.com/share/g/18qkaaH1Nw/";
  const MESSENGER_GROUP_LINK = "https://m.me/j/YEaDiAW7fWW_VYHH";
  const WHATSAPP_GROUP_LINK = "https://chat.whatsapp.com/BvN5tcgY2rW2Xl2kmem1Tl";

  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  return (
    <div>
      <Navbar />
      <Banner />
      <UpcomingPuja />
      <TodaySmaranikaCard />

      {/* পাড়ার সামাজিক যোগাযোগ সেকশন */}
      <section className="max-w-4xl mx-auto px-4 pt-8 pb-4">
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
              className="bg-[#1877F2] hover:bg-[#166fe5] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/30 hover:shadow-lg hover:shadow-blue-500/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              <span>👥</span> ফেসবুক গ্রুপ
            </a>

            <a
              href={MESSENGER_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#0084FF] hover:bg-[#0073e6] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-sky-500/30 hover:shadow-lg hover:shadow-sky-500/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              <span>⚡</span> মেসেঞ্জার গ্রুপ
            </a>

            <a
              href={WHATSAPP_GROUP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs md:text-sm font-bold px-4 py-2.5 rounded-xl shadow-md shadow-green-500/30 hover:shadow-lg hover:shadow-green-500/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 flex items-center gap-2"
            >
              <span>💬</span> হোয়াটসঅ্যাপ গ্রুপ
            </a>
          </div>
        </div>
      </section>

      {/* তথ্য সংশোধন ও পরামর্শ বক্স */}
      <section className="max-w-4xl mx-auto px-4 py-4">
        <div className="bg-amber-50/90 border border-amber-200 rounded-3xl p-5 md:p-7 shadow-sm text-center">
          <span className="text-2xl block mb-1.5">💬</span>
          <h3 className="text-lg md:text-xl font-bold text-red-800">
            তথ্য সংশোধন ও পরামর্শ
          </h3>
          <p className="text-xs md:text-sm text-amber-900/80 mt-1 max-w-lg mx-auto">
            প্রণামী বা চাঁদার হিসাবে কোনো ভুল চোখে পড়লে, নামের বানান ঠিক করতে চাইলে কিংবা পূজা ও পাড়ার উন্নয়ন নিয়ে কোনো পরামর্শ থাকলে সরাসরি আমাদের জানান।
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowFeedbackModal(true)}
              className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white text-xs md:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-red-700/25 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <span>✍️</span> বার্তা / মতামত পাঠান
            </button>
          </div>
        </div>
      </section>

      <NewYearPopup />
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        initialCategory="পরামর্শ"
      />
    </div>
  );
}