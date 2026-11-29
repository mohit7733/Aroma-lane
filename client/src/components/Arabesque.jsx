export function ArabStar({ className = 'h-4 w-4 text-[#c6a15b]' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g transform="translate(12 12)">
        <rect x="-5.2" y="-5.2" width="10.4" height="10.4" fill="currentColor" />
        <rect x="-5.2" y="-5.2" width="10.4" height="10.4" fill="currentColor" transform="rotate(45)" />
      </g>
    </svg>
  );
}

export function ArabDivider({ className = '' }) {
  return (
    <div className={`flex items-center gap-3 text-[#c6a15b] ${className}`} aria-hidden="true">
      <span className="h-px w-10 bg-current" />
      <ArabStar className="h-3.5 w-3.5" />
      <span className="h-px w-10 bg-current" />
    </div>
  );
}
