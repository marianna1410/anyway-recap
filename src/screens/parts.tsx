/* «Tap to continue» is a real button: keyboard and screen-reader users can move on with it. */
export function Hint({ onNext }: { onNext: () => void }) {
  return (
    <button
      type="button"
      onClick={onNext}
      className="mx-auto flex h-5 shrink-0 items-center rounded-xs px-2 text-caption text-muted"
    >
      Tap to continue
    </button>
  );
}
