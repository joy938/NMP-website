'use client';

export default function AmountTable({
  headers = [],
  rows = [],
  emptyText = 'কোনো তথ্য পাওয়া যায়নি।',
  renderMobileCard,
  renderDesktopRow,
}) {
  if (!rows.length) {
    return (
      <div className="py-10 text-center text-gray-400 text-sm">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* মোবাইল ভিউ: কম্প্যাক্ট কার্ড */}
      <div className="space-y-2.5 sm:hidden print:hidden">
        {rows.map((row, index) => (
          <div key={row.id ?? index}>
            {renderMobileCard ? renderMobileCard(row, index) : null}
          </div>
        ))}
      </div>

      {/* ডেস্কটপ ও প্রিন্ট ভিউ: tabular-nums টেবিল */}
      <div className="hidden sm:block print:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm tabular-nums">
          <thead className="bg-gray-100/90 print:bg-transparent text-gray-700 text-xs uppercase border-b border-gray-300">
            <tr>
              {headers.map((h, i) => (
                <th
                  key={h.key ?? i}
                  className={`py-2.5 px-3 font-bold ${h.className || ''}`}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row, index) => (
              <tr
                key={row.id ?? index}
                className="even:bg-orange-100/50 print:even:bg-transparent hover:bg-orange-100 transition-colors"
              >
                {renderDesktopRow ? renderDesktopRow(row, index) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}