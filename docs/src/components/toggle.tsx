export function Toggle({
  children,
  on,
  onToggle,
}: {
  children: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className="group text-foreground flex shrink-0 items-center gap-2 rounded-sm text-[13px] font-[450] outline-offset-4 select-none focus-visible:outline-2"
    >
      {children}
      <span className="bg-foreground/20 group-aria-checked:bg-foreground flex h-5 w-8 rounded-full p-0.5 transition-colors duration-150">
        <span className="size-4 rounded-full bg-white shadow-sm duration-150 ease-out group-aria-checked:translate-x-3 motion-safe:transition-transform" />
      </span>
    </button>
  );
}
