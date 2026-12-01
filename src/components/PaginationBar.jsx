import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

/**
 * Reusable cursor-pagination controls (Previous / Page N / Next).
 */
export function PaginationBar({
  page,
  hasPrevPage,
  hasNextPage,
  loading = false,
  itemCount = 0,
  onPrev,
  onNext,
  prevLabel = 'Previous',
  nextLabel = 'Next',
  pageLabel = 'Page',
}) {
  if (!hasPrevPage && !hasNextPage) return null;

  return (
    <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-[#dce8ec] px-4 py-3 shadow-2xs">
      <div className="text-xs font-semibold text-[#607586]">
        {pageLabel} <span className="font-black text-[#123b5d]">{page}</span>
        {itemCount > 0 && (
          <span className="ml-2 text-[#607586]">({itemCount} shown)</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          icon={ChevronLeft}
          onClick={onPrev}
          disabled={!hasPrevPage || loading}
        >
          {prevLabel}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onNext}
          disabled={!hasNextPage || loading}
          className="flex items-center gap-1"
        >
          <span>{nextLabel}</span>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
