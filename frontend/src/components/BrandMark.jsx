// The Save My SPM logo (compass, cap and cape) with no tile behind it, so it
// sits straight on the page colour. Two cut-outs of the same artwork: dark
// linework for the cream theme, cream linework for the dark theme. The theme
// is a class on <html>, so plain dark: utilities pick the right one.
// Decorative: the link around it carries the name.
export default function BrandMark({ className = '' }) {
  const img = 'h-full w-full object-contain'
  return (
    <span className={`relative block shrink-0 ${className}`}>
      <img
        src="/images/logo-light.png"
        alt=""
        width="154"
        height="142"
        decoding="async"
        className={`${img} dark:hidden`}
      />
      <img
        src="/images/logo-dark.png"
        alt=""
        width="154"
        height="142"
        decoding="async"
        className={`${img} hidden dark:block`}
      />
    </span>
  )
}
