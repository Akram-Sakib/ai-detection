/** Three lines of text, one of them marked. Same drawing as app/icon.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <rect
        x="7"
        y="8"
        width="18"
        height="3"
        rx="1.5"
        className="fill-primary-foreground/45"
      />
      <rect x="5" y="13" width="17" height="7" rx="2" className="fill-ai" />
      <rect
        x="7"
        y="22"
        width="11"
        height="3"
        rx="1.5"
        className="fill-primary-foreground/45"
      />
    </svg>
  );
}
