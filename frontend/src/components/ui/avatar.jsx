const TINTS = ['bg-highlight-blue', 'bg-highlight-pink', 'bg-highlight-green', 'bg-highlight-orange', 'bg-highlight-yellow']

// A reader: their photo, or the first letter of their name on a colour that is
// always the same for that name.
export default function Avatar({ name = '', src = '', className = 'h-10 w-10 text-[20px]' }) {
  const tint = TINTS[[...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % TINTS.length]
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-graphite font-hand font-bold uppercase leading-none text-graphite ${tint} ${className}`}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : name[0] || '?'}
    </span>
  )
}
