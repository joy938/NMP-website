export default function Loader({ text = 'তথ্য লোড হচ্ছে...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 gap-3">
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* বাইরের লাল স্পিনার রিং */}
        <div className="absolute inset-0 rounded-full border-3 border-amber-200 border-t-red-700 animate-spin" />
        {/* ভেতরের বিপরীতমুখী সোনালি রিং */}
        <div
          className="absolute inset-1.5 rounded-full border-2 border-red-100 border-b-amber-500 animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '1.1s' }}
        />
        {/* মাঝখানের লোগো */}
        <img
          src="/logo.png"
          alt="লোডিং"
          className="w-9 h-9 rounded-full object-contain bg-white p-0.5 shadow-xs"
        />
      </div>
      <p className="text-xs sm:text-sm font-semibold text-gray-600 animate-pulse">
        {text}
      </p>
    </div>
  );
}