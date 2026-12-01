import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Shared cursor-pagination toolbar for public and admin directories.
 */
export function PaginationControls({
  page = 1,
  hasPrev = false,
  hasMore = false,
  loading = false,
  isSearchMode = false,
  itemCount = 0,
  onPrev,
  onNext,
  lang = 'en',
}) {
  if (isSearchMode || (!hasPrev && !hasMore && page <= 1)) {
    return null;
  }

  const prevLabel = lang === 'bn' ? 'পূর্ববর্তী' : lang === 'hi' ? 'पिछला' : 'Previous';
  const nextLabel = lang === 'bn' ? 'পরবর্তী' : lang === 'hi' ? 'अगला' : 'Next';
  const pageLabel = lang === 'bn' ? 'পৃষ্ঠা' : lang === 'hi' ? 'पृष्ठ' : 'Page';
  const showingLabel =
    lang === 'bn'
      ? `${itemCount} জন দেখানো হচ্ছে`
      : lang === 'hi'
      ? `${itemCount} रिकॉर्ड दिखाए जा रहे हैं`
      : `Showing ${itemCount} on this page`;

  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-[#dce8ec] px-4 py-3 shadow-xs">
      <span className="text-xs font-semibold text-[#607586]">
        {pageLabel} <strong className="text-[#123b5d]">{page}</strong> • {showingLabel}
      </span>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={!hasPrev || loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#dce8ec] bg-white text-xs font-bold text-[#123b5d] hover:border-[#159a87] hover:text-[#159a87] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{prevLabel}</span>
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={!hasMore || loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#159a87] bg-[#159a87] text-xs font-bold text-white hover:bg-[#128473] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span>{nextLabel}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
