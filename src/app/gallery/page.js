'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Loader from '@/components/Loader';

const formatImageUrl = (url, size = 'w400') => {
  if (!url) return '';
  const driveRegex = /(?:drive\.google\.com\/(?:file\/d\/|open\?id=|thumbnail\?id=)|lh3\.googleusercontent\.com\/d\/)([a-zA-Z0-9_-]+)/;
  const match = url.match(driveRegex);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}=${size}`;
  }
  return url;
};

const toBanglaDigits = (num) => {
  const bn = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => bn[d]);
};

const compressImageToBase64 = (file, maxWidth = 1600, quality = 0.8) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ফাইল পড়া যায়নি।'));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error('ছবি প্রসেস করা যায়নি।'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('ক্যানভাস তৈরি হয়নি।'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });

const INITIAL_VISIBLE_COUNT = 12;

export default function GalleryPage() {
  const ADMIN_PIN = '0000';

  const GOOGLE_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/1oqiuDanj6k0jTiqPYzIdWe7nAVWuS1KPgOUNKjwOFiY/gviz/tq?tqx=out:csv&gid=0';
  const FORM_RESPONSES_CSV_URL = 'https://docs.google.com/spreadsheets/d/1oqiuDanj6k0jTiqPYzIdWe7nAVWuS1KPgOUNKjwOFiY/gviz/tq?tqx=out:csv&gid=1338216814';
  const GOOGLE_SHEET_EDIT_URL = 'https://docs.google.com/spreadsheets/d/1oqiuDanj6k0jTiqPYzIdWe7nAVWuS1KPgOUNKjwOFiY/edit?usp=sharing';
  const UPLOAD_SCRIPT_URL = process.env.NEXT_PUBLIC_GALLERY_UPLOAD_URL || '';

  const [selectedAlbum, setSelectedAlbum] = useState('সব ছবি');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [loadedMap, setLoadedMap] = useState({});

  const [selectedImage, setSelectedImage] = useState(null);
  const [touchStartX, setTouchStartX] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const lastTapRef = useRef(0);

  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [photos, setPhotos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  // ইন-পেজ আপলোড মডাল স্টেট
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploadAlbumOption, setUploadAlbumOption] = useState('সরস্বতী পূজা ২০২৭');
  const [customAlbum, setCustomAlbum] = useState('');
  const [uploadCredit, setUploadCredit] = useState('');
  const [uploadPreview, setUploadPreview] = useState('');
  const [uploadBase64, setUploadBase64] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const uploadInputRef = useRef(null);

  const fetchGalleryData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    setIsError(false);
    try {
      const [mainRes, formRes] = await Promise.all([
        fetch(`${GOOGLE_SHEET_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' }),
        fetch(`${FORM_RESPONSES_CSV_URL}&t=${Date.now()}`, { cache: 'no-store' }).catch(() => null),
      ]);

      const parsedFormPhotos = [];
      if (formRes && formRes.ok) {
        const formText = await formRes.text();
        const formLines = formText.trim().split(/\r?\n/);
        for (let i = formLines.length - 1; i >= 1; i--) {
          const line = formLines[i];
          if (!line.trim()) continue;
          const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map((val) =>
            val.replace(/^"|"$/g, '').replace(/""/g, '"').trim()
          );
          if (cols.length >= 2 && cols[1]) {
            parsedFormPhotos.push({
              id: `form-${i}`,
              imageUrl: formatImageUrl(cols[1], 'w400'),
              fullImageUrl: formatImageUrl(cols[1], 'w1200'),
              caption: cols[2] || 'পূজার স্মৃতি',
              album: cols[3] ? cols[3].trim() : 'সাধারণ',
              credit: cols[4] ? cols[4].trim() : '',
            });
          }
        }
      }

      const csvText = await mainRes.text();
      const lines = csvText.trim().split(/\r?\n/);
      const parsedMainPhotos = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;

        const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map((val) =>
          val.replace(/^"|"$/g, '').replace(/""/g, '"').trim()
        );

        if (cols.length >= 2 && cols[0]) {
          parsedMainPhotos.push({
            id: `main-${i}`,
            imageUrl: formatImageUrl(cols[0], 'w400'),
            fullImageUrl: formatImageUrl(cols[0], 'w1200'),
            caption: cols[1] || 'পূজার স্মৃতি',
            album: cols[2] ? cols[2].trim() : 'সাধারণ',
            credit: cols[3] ? cols[3].trim() : '',
          });
        }
      }

      const combined = [...parsedMainPhotos, ...parsedFormPhotos];
      setPhotos(combined);
      try {
        localStorage.setItem('nmp_cache_gallery', JSON.stringify(combined));
      } catch {}
    } catch (error) {
      console.error('গ্যালারি লোড করতে সমস্যা হয়েছে:', error);
      if (!silent) setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem('nmp_is_admin') === 'true') {
      setIsAdmin(true);
    }

    let hasCache = false;
    try {
      const cached = localStorage.getItem('nmp_cache_gallery');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed.map((item) => ({
            ...item,
            imageUrl: formatImageUrl(item.imageUrl, 'w400'),
            fullImageUrl: formatImageUrl(item.fullImageUrl || item.imageUrl, 'w1200'),
          }));
          setPhotos(normalized);
          setIsLoading(false);
          hasCache = true;
        }
      }
    } catch {}

    fetchGalleryData(hasCache);
  }, []);

  const handleSelectUploadFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadStatus('ছবি অপ্টিমাইজ হচ্ছে...');
    try {
      const compressed = await compressImageToBase64(file, 1600, 0.8);
      setUploadPreview(compressed);
      setUploadBase64(compressed);
      setUploadStatus('');
    } catch (err) {
      setUploadStatus(err.message || 'ছবি প্রসেস করা যায়নি।');
    }
  };

  const resetUploadModal = () => {
    setShowUploadModal(false);
    setUploadCaption('');
    setUploadAlbumOption('সরস্বতী পূজা ২০২৭');
    setCustomAlbum('');
    setUploadCredit('');
    setUploadPreview('');
    setUploadBase64('');
    setUploadStatus('');
    if (uploadInputRef.current) uploadInputRef.current.value = '';
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!UPLOAD_SCRIPT_URL) {
      setUploadStatus('আপলোড URL সেট করা নেই (.env.local-এ NEXT_PUBLIC_GALLERY_UPLOAD_URL দিন)।');
      return;
    }
    if (!uploadBase64) {
      setUploadStatus('আগে একটি ছবি সিলেক্ট করুন।');
      return;
    }
    const cleanCaption = uploadCaption.trim();
    if (!cleanCaption) {
      setUploadStatus('অনুগ্রহ করে একটি ক্যাপশন লিখুন।');
      return;
    }

    const finalAlbum =
      uploadAlbumOption === '__other__'
        ? customAlbum.trim() || 'সাধারণ'
        : uploadAlbumOption;

    setIsUploading(true);
    setUploadStatus('ড্রাইভ ও শিটে আপলোড হচ্ছে...');

    try {
      await fetch(UPLOAD_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          imageBase64: uploadBase64,
          mimeType: 'image/jpeg',
          caption: cleanCaption,
          album: finalAlbum,
          credit: uploadCredit.trim(),
        }),
      });

      setUploadStatus('আপলোড পাঠানো হয়েছে! গ্যালারি আপডেট হচ্ছে...');
      setSelectedAlbum('সব ছবি');
      setVisibleCount((c) => Math.max(c, INITIAL_VISIBLE_COUNT));

      setTimeout(async () => {
        await fetchGalleryData(true);
        resetUploadModal();
      }, 1800);
    } catch (err) {
      setUploadStatus('আপলোডে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAlbumChange = (album) => {
    setSelectedAlbum(album);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setIsAdmin(true);
      sessionStorage.setItem('nmp_is_admin', 'true');
      setShowPinModal(false);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('ভুল পিন কোড!');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('nmp_is_admin');
  };

  const albums = ['সব ছবি', ...Array.from(new Set(photos.map((p) => p.album).filter(Boolean)))];
  const newPhotoIds = new Set(photos.slice(0, 3).map((p) => p.id));

  const filteredPhotos = photos.filter(
    (p) => selectedAlbum === 'সব ছবি' || p.album === selectedAlbum
  );

  const visiblePhotos = filteredPhotos.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPhotos.length;

  const currentIndex = selectedImage
    ? filteredPhotos.findIndex((p) => p.id === selectedImage.id)
    : -1;

  useEffect(() => {
    if (currentIndex === -1 || filteredPhotos.length <= 1) return;
    const nextPhoto = filteredPhotos[(currentIndex + 1) % filteredPhotos.length];
    if (nextPhoto?.fullImageUrl) {
      const preload = new window.Image();
      preload.src = nextPhoto.fullImageUrl;
    }
  }, [currentIndex, filteredPhotos]);

  const closeLightbox = () => {
    setSelectedImage(null);
    setIsZoomed(false);
  };

  const handlePrev = () => {
    if (filteredPhotos.length <= 1 || currentIndex === -1) return;
    const prevIdx = (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
    setIsZoomed(false);
    setSelectedImage(filteredPhotos[prevIdx]);
  };

  const handleNext = () => {
    if (filteredPhotos.length <= 1 || currentIndex === -1) return;
    const nextIdx = (currentIndex + 1) % filteredPhotos.length;
    setIsZoomed(false);
    setSelectedImage(filteredPhotos[nextIdx]);
  };

  useEffect(() => {
    if (!selectedImage) return;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
      else if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedImage, currentIndex, filteredPhotos.length]);

  const handleTouchStart = (e) => {
    if (isZoomed) return;
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e) => {
    if (isZoomed || touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 50) handleNext();
    else if (diff < -50) handlePrev();
    setTouchStartX(null);
  };

  const handleImageTap = (e) => {
    e.stopPropagation();
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      setIsZoomed((prev) => !prev);
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-800">
      <Navbar />

      <div className="max-w-6xl mx-auto py-3 sm:py-8 px-3 sm:px-4">
        <div className="flex flex-wrap justify-between items-center gap-1.5 sm:gap-2 mb-3 sm:mb-6">
          <Link href="/" className="inline-flex items-center text-red-600 hover:text-red-800 font-medium text-xs sm:text-sm">
            ← হোমে ফিরে যান
          </Link>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {isAdmin ? (
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <a
                  href={GOOGLE_SHEET_EDIT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] sm:text-xs bg-red-700 hover:bg-red-800 text-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full font-bold transition flex items-center gap-1 shadow-sm"
                >
                  <span>📊</span> শিটে ছবি যোগ করুন
                </a>
                <button
                  onClick={handleAdminLogout}
                  className="text-[11px] sm:text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full cursor-pointer"
                >
                  লগআউট
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowPinModal(true)}
                className="text-[11px] sm:text-xs text-red-700 hover:text-red-900 bg-red-50 border border-red-200 px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full font-semibold transition cursor-pointer"
              >
                🔒 অ্যাডমিন
              </button>
            )}

            <button
              onClick={() => fetchGalleryData(false)}
              disabled={isLoading}
              title="নতুন ছবি লোড করতে ক্লিক করুন"
              className="text-[11px] sm:text-xs bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full font-semibold transition flex items-center gap-1 cursor-pointer"
            >
              <span className={isLoading ? 'animate-spin' : ''}>🔄</span> {isLoading ? 'লোড...' : 'রিফ্রেশ'}
            </button>
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-700 via-amber-600 to-red-700 text-white p-4 sm:p-7 md:p-9 rounded-2xl sm:rounded-3xl shadow-lg mb-4 sm:mb-8 text-center">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight">
            ফটো গ্যালারি
          </h1>
          <p className="text-amber-100 text-[11px] sm:text-xs md:text-sm mt-1 sm:mt-2 max-w-md mx-auto leading-snug">
            আমাদের নবীন মহাজন পাড়ার সকল পূজা ও মহোৎসবের আনন্দঘন মুহূর্তের আলোকচিত্রমালা।
          </p>
          <div className="mt-3 sm:mt-5">
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-white text-red-700 hover:bg-amber-50 font-bold text-xs sm:text-sm px-4 py-2 sm:px-5 sm:py-2.5 rounded-full shadow-md transition active:scale-95 cursor-pointer"
            >
              <span>📸</span> আপনার তোলা ছবি যোগ করুন
            </button>
          </div>
        </div>

        <div className="w-fit max-w-full mx-auto flex items-center gap-1.5 sm:gap-2 mb-4 sm:mb-8 overflow-x-auto pb-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {albums.map((album) => {
            const isActive = selectedAlbum === album;
            return (
              <button
                key={album}
                onClick={() => handleAlbumChange(album)}
                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs md:text-sm font-bold transition shadow-xs shrink-0 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-red-700 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {album}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-gray-500 text-sm flex flex-col items-center gap-2">
            <Loader />
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-red-600 text-sm">
            গুগল শিট লোড করতে সমস্যা হয়েছে। শিটটির শেয়ারিং পারমিশন &apos;Anyone with the link&apos; আছে কি না চেক করুন।
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="bg-white p-12 text-center text-gray-400 rounded-2xl border border-gray-200 text-sm">
            এই অ্যালবামে কোনো ছবি নেই।
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {visiblePhotos.map((photo, idx) => {
                const isImgLoaded = !!loadedMap[photo.id];
                return (
                  <div
                    key={photo.id}
                    onClick={() => {
                      setIsZoomed(false);
                      setSelectedImage(photo);
                    }}
                    className="relative h-64 md:h-72 rounded-3xl overflow-hidden border border-gray-200/80 shadow-md hover:shadow-2xl hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 group cursor-pointer bg-stone-200"
                  >
                    {!isImgLoaded && (
                      <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-stone-200 via-stone-100 to-stone-200 flex items-center justify-center">
                        <span className="text-2xl opacity-40">🖼️</span>
                      </div>
                    )}
                    <img
                      src={photo.imageUrl}
                      alt={photo.caption}
                      loading={idx < 6 ? 'eager' : 'lazy'}
                      decoding="async"
                      onLoad={() => setLoadedMap((prev) => ({ ...prev, [photo.id]: true }))}
                      onError={() => setLoadedMap((prev) => ({ ...prev, [photo.id]: true }))}
                      className={`w-full h-full object-cover group-hover:scale-105 transition duration-500 ${
                        isImgLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none"
                    />

                    <span className="absolute top-3 left-3 bg-black/55 backdrop-blur-md border border-white/15 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                      {photo.album}
                    </span>
                    {newPhotoIds.has(photo.id) && (
                      <span className="absolute top-3 right-3 bg-gradient-to-r from-red-600 to-amber-500 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md">
                        ✨ নতুন
                      </span>
                    )}

                    <div className="absolute inset-x-0 bottom-0 p-4 pr-14 text-white">
                      <h3 className="font-bold text-sm leading-snug line-clamp-2 drop-shadow-sm">
                        {photo.caption}
                      </h3>
                      {photo.credit && (
                        <p className="text-[11px] text-amber-200 font-medium mt-1 drop-shadow-sm">
                          photo credit : &quot;{photo.credit}&quot;
                        </p>
                      )}
                    </div>

                    <span
                      className="absolute bottom-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 backdrop-blur-md border border-white/30 text-white text-sm flex items-center justify-center shadow-md group-hover:bg-red-600 group-hover:border-red-500 group-hover:scale-110 transition duration-200"
                      title="বড় করে দেখুন"
                    >
                      ⤢
                    </span>
                  </div>
                );
              })}
            </div>

            {hasMore && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + INITIAL_VISIBLE_COUNT)}
                  className="inline-flex items-center gap-2 bg-white hover:bg-red-50 text-red-700 border border-red-200 font-bold text-xs sm:text-sm px-6 py-2.5 rounded-full shadow-sm transition cursor-pointer"
                >
                  <span>আরও ছবি দেখুন</span>
                  <span className="text-xs text-gray-500">
                    ({toBanglaDigits(visiblePhotos.length)} / {toBanglaDigits(filteredPhotos.length)})
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* ইন-পেজ ছবি আপলোড মডাল */}
      {showUploadModal && (
        <div
          className="fixed inset-0 bg-black/65 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={resetUploadModal}
        >
          <div
            className="bg-white rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl border border-amber-200 my-auto max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-black text-red-700">📸 ছবি যোগ করুন</h3>
              <button
                type="button"
                onClick={resetUploadModal}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3">
              <label className="block border-2 border-dashed border-amber-300 hover:border-red-500 rounded-2xl p-4 text-center cursor-pointer bg-amber-50/50 transition">
                {uploadPreview ? (
                  <img
                    src={uploadPreview}
                    alt="প্রিভিউ"
                    className="w-full h-44 object-cover rounded-xl"
                  />
                ) : (
                  <div className="py-6 text-sm text-gray-600">
                    <div className="text-2xl mb-1">🖼️</div>
                    ছবি বেছে নিন (অটো কম্প্রেস হবে)
                  </div>
                )}
                <input
                  ref={uploadInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleSelectUploadFile}
                />
              </label>

              <input
                type="text"
                placeholder="কয়েক শব্দের ক্যাপশন, যেমন: মায়ের প্রতিমা"
                value={uploadCaption}
                onChange={(e) => setUploadCaption(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:border-red-600"
              />

              <select
                value={uploadAlbumOption}
                onChange={(e) => setUploadAlbumOption(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:border-red-600 bg-white"
              >
                <option value="সরস্বতী পূজা ২০২৭">সরস্বতী পূজা ২০২৭</option>
                <option value="বাসন্তী পূজা ২০২৭">বাসন্তী পূজা ২০২৭</option>
                <option value="__other__">+ অন্যান্য</option>
              </select>

              {uploadAlbumOption === '__other__' && (
                <input
                  type="text"
                  placeholder="নিজের মতো পূজা ও বছর লিখুন (যেমন: কার্তিক পূজা ২০২৬)"
                  value={customAlbum}
                  onChange={(e) => setCustomAlbum(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-amber-300 text-sm outline-none focus:border-red-600 bg-amber-50/40"
                />
              )}

              <input
                type="text"
                placeholder="আপনার নাম (ঐচ্ছিক)"
                value={uploadCredit}
                onChange={(e) => setUploadCredit(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:border-red-600"
              />

              {uploadStatus && (
                <p className="text-xs font-semibold text-center text-red-700">{uploadStatus}</p>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetUploadModal}
                  className="flex-1 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 py-2.5 rounded-xl bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                >
                  {isUploading ? 'আপলোড হচ্ছে...' : 'আপলোড করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ফুলস্ক্রিন ভিউ */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-4 select-none"
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {currentIndex !== -1 && (
            <div className="absolute top-5 left-5 bg-black/60 border border-white/20 text-white text-xs sm:text-sm font-bold px-3 py-1 rounded-full">
              {toBanglaDigits(currentIndex + 1)} / {toBanglaDigits(filteredPhotos.length)}
            </div>
          )}

          <button
            onClick={closeLightbox}
            className="absolute top-5 right-5 text-white/80 hover:text-white text-2xl sm:text-3xl font-bold bg-black/50 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>

          {!isZoomed && filteredPhotos.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrev();
              }}
              aria-label="আগের ছবি"
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/55 hover:bg-black/80 text-white text-2xl font-bold flex items-center justify-center border border-white/20 transition active:scale-95 z-10 cursor-pointer"
            >
              {'<'}
            </button>
          )}

          <div
            className={`max-w-4xl max-h-[80vh] flex flex-col items-center ${
              isZoomed ? 'px-2' : 'px-8 sm:px-14'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={
                isZoomed
                  ? 'max-h-[75vh] max-w-[92vw] overflow-auto rounded-xl shadow-2xl'
                  : 'flex items-center justify-center'
              }
            >
              <img
                src={selectedImage.fullImageUrl || selectedImage.imageUrl}
                alt={selectedImage.caption}
                decoding="async"
                onClick={handleImageTap}
                className={
                  isZoomed
                    ? 'w-[180%] max-w-none rounded-xl cursor-zoom-out select-none'
                    : 'max-w-full max-h-[75vh] object-contain rounded-xl shadow-2xl cursor-zoom-in select-none'
                }
              />
            </div>

            <div className="mt-3 text-center text-white">
              <span className="text-xs bg-red-600 px-2 py-0.5 rounded font-bold mr-2">
                {selectedImage.album}
              </span>
              <span className="text-sm md:text-base font-semibold">
                {selectedImage.caption}
              </span>
              {selectedImage.credit && (
                <p className="text-xs text-amber-200 mt-1 font-medium">
                  photo credit : &quot;{selectedImage.credit}&quot;
                </p>
              )}
            </div>
          </div>

          {!isZoomed && filteredPhotos.length > 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNext();
              }}
              aria-label="পরের ছবি"
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/55 hover:bg-black/80 text-white text-2xl font-bold flex items-center justify-center border border-white/20 transition active:scale-95 z-10 cursor-pointer"
            >
              {'>'}
            </button>
          )}
        </div>
      )}

      {/* অ্যাডমিন পিন মডাল */}
      {showPinModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-800 mb-1">অ্যাডমিন প্রবেশ</h3>
            <p className="text-xs text-gray-500 mb-4">গুগল শিট খুলতে ৪ ডিজিটের পিন লিখুন।</p>

            <form onSubmit={handleAdminLogin}>
              <input
                type="password"
                inputMode="numeric"
                placeholder="••••"
                maxLength={4}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full p-2.5 border border-gray-300 rounded-lg text-center tracking-widest text-2xl font-bold outline-none focus:border-red-600 mb-2"
                autoFocus
              />
              {pinError && <p className="text-xs text-red-600 mb-3">{pinError}</p>}

              <div className="flex gap-2 justify-end mt-4">
                <button
                  type="button"
                  onClick={() => { setShowPinModal(false); setPinError(''); setPinInput(''); }}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-red-700 hover:bg-red-800 text-white font-medium rounded-lg cursor-pointer"
                >
                  প্রবেশ করুন
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}