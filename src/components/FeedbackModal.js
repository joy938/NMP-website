'use client';
import { useState, useEffect } from 'react';

const FEEDBACK_FORM_LINK = 'https://forms.gle/ecekat2Lqb7kVv3ZA';
const FEEDBACK_UPLOAD_URL = process.env.NEXT_PUBLIC_FEEDBACK_UPLOAD_URL || '';

const CATEGORIES = ['তথ্য সংশোধন', 'পরামর্শ', 'অভিযোগ'];

export default function FeedbackModal({ isOpen, onClose, initialCategory = 'পরামর্শ' }) {
  const [category, setCategory] = useState(initialCategory);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory);
      setStatus('');
      setSubmitted(false);
    }
  }, [isOpen, initialCategory]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanMessage = message.trim();
    if (!cleanMessage) {
      setStatus('অনুগ্রহ করে আপনার বার্তা বা মতামত লিখুন।');
      return;
    }

    if (!FEEDBACK_UPLOAD_URL) {
      setStatus('সার্ভার URL সেট করা নেই (.env.local-এ NEXT_PUBLIC_FEEDBACK_UPLOAD_URL দিন)।');
      return;
    }

    setIsSubmitting(true);
    setStatus('পাঠানো হচ্ছে...');

    try {
      await fetch(FEEDBACK_UPLOAD_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          type: 'feedback',
          category,
          name: name.trim(),
          contact: contact.trim(),
          message: cleanMessage,
          submittedAt: new Date().toISOString(),
        }),
      });

      setSubmitted(true);
      setStatus('ধন্যবাদ! আপনার বার্তা সংরক্ষণ করা হয়েছে।');
      setName('');
      setContact('');
      setMessage('');
    } catch {
      setStatus('পাঠাতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-amber-200 my-auto"
      >
        <div className="h-1.5 bg-gradient-to-r from-red-700 via-amber-500 to-red-700" />
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <h3 className="text-lg font-extrabold text-red-900">💬 অভিযোগ / পরামর্শ</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                নবীন মহাজন পাড়ার যেকোনো তথ্য সংশোধন বা মতামত সরাসরি জানান।
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-sm flex items-center justify-center shrink-0 cursor-pointer"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`text-xs px-3 py-1.5 rounded-full font-bold transition cursor-pointer ${
                      active
                        ? 'bg-red-700 text-white shadow-sm'
                        : 'bg-amber-50 text-amber-950 border border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="আপনার নাম (ঐচ্ছিক)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm outline-none focus:border-red-700"
              />
              <input
                type="text"
                placeholder="ফোন / যোগাযোগ (ঐচ্ছিক)"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm outline-none focus:border-red-700"
              />
            </div>

            <textarea
              rows={4}
              placeholder="আপনার অভিযোগ, পরামর্শ বা সংশোধনের বিবরণ লিখুন (আবশ্যিক)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm outline-none focus:border-red-700 resize-none"
            />

            {status && (
              <p
                className={`text-xs font-semibold text-center ${
                  submitted ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                {status}
              </p>
            )}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-bold cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {isSubmitting ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}
              </button>
            </div>

            <div className="pt-2 border-t border-stone-100 text-center">
              <a
                href={FEEDBACK_FORM_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-stone-500 hover:text-red-700 underline"
              >
                বিকল্প হিসেবে Google Form-এ খুলুন
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}