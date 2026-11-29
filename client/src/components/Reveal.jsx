/** Kept for compatibility — homepage motion now uses GSAP via data-lux. */
export default function Reveal({ children, className = '' }) {
  return (
    <div className={className} data-lux="section">
      {children}
    </div>
  );
}
