interface SegmentedProgressBarProps {
  completed: number;
  total: number;
  labelEs: string;
}

/**
 * Clean distraction-free segmented session progress bar (inspired by Lemma's study loop).
 */
export function SegmentedProgressBar({
  completed,
  total,
  labelEs,
}: SegmentedProgressBarProps) {
  const safeTotal = Math.max(1, Math.min(15, total));
  const filledCount = Math.max(
    0,
    Math.min(safeTotal, Math.round((completed / Math.max(1, total)) * safeTotal)),
  );

  return (
    <div
      className="c-seg-progress"
      role="progressbar"
      aria-label={labelEs}
      aria-valuenow={completed}
      aria-valuemin={0}
      aria-valuemax={Math.max(1, total)}
    >
      {Array.from({ length: safeTotal }, (_, idx) => (
        <span
          key={idx}
          className={`c-seg-bar ${idx < filledCount ? "c-seg-bar--done" : ""}`}
        />
      ))}
    </div>
  );
}
