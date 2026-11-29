import { ArabDivider } from './Arabesque';

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-medium tracking-wide transition disabled:opacity-50';
  const styles = {
    primary: 'bg-[#12100e] text-[#f6f1e7] hover:bg-[#c6a15b] hover:text-[#12100e]',
    secondary: 'bg-[#c6a15b] text-[#12100e] hover:bg-[#d4b483]',
    outline: 'border border-[#c6a15b] text-[#12100e] hover:bg-[#12100e] hover:text-[#f6f1e7]',
    ghost: 'text-primary hover:bg-black/5',
  };
  return (
    <button className={`${base} ${styles[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`w-full rounded-sm border border-border bg-surface px-3 py-2.5 outline-none focus:border-secondary ${className}`}
      {...props}
    />
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full rounded-sm border border-border bg-surface px-3 py-2.5 outline-none focus:border-secondary ${className}`}
      {...props}
    />
  );
}

export function Badge({ children, tone = 'sale' }) {
  const tones = {
    sale: 'bg-accent text-white',
    soft: 'bg-secondary/15 text-secondary',
    dark: 'bg-primary text-white',
  };
  return (
    <span className={`inline-flex px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, action, align = 'left' }) {
  return (
    <div
      className={`mb-6 flex flex-wrap gap-4 md:mb-10 ${
        align === 'center' ? 'flex-col items-center text-center' : 'items-end justify-between'
      }`}
    >
      <div className={align === 'center' ? 'max-w-2xl' : ''}>
        {eyebrow && (
          <p className="mb-2 text-[11px] uppercase tracking-[0.28em] text-secondary">{eyebrow}</p>
        )}
        <ArabDivider className={`mb-4 ${align === 'center' ? 'justify-center' : ''}`} />
        <div className="hidden" data-lux="rule" />
        <h2 className="font-display text-[1.7rem] leading-tight sm:text-3xl md:text-5xl" data-lux="heading">
          {title}
        </h2>
        {subtitle && <p className="mt-3 max-w-xl text-sm text-muted md:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-sm border border-dashed border-border bg-surface/70 px-6 py-16 text-center">
      <h3 className="font-display text-2xl">{title}</h3>
      <div className="mt-3 text-muted">{children}</div>
    </div>
  );
}
