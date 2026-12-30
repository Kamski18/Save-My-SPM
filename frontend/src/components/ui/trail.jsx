// The pencil trail that leads from one part of the home page to the next, with a
// paper plane at the end of the last one. It is drawn as the page is scrolled
// where the browser can do that, and is simply there where it cannot.
const PATHS = {
  // Down from the right, one loop, out to the left.
  left: 'M352 6C330 58 262 62 214 60C166 58 158 22 190 20C222 18 216 70 160 86C112 100 52 96 14 128',
  right: 'M8 6C30 58 98 62 146 60C194 58 202 22 170 20C138 18 144 70 200 86C248 100 308 96 346 128',
}

export default function Trail({ to = 'left', plane = false, className = '' }) {
  const id = `trail-${to}${plane ? '-plane' : ''}`
  const end = to === 'left' ? 'translate(14 128) scale(-1 1) rotate(38)' : 'translate(346 128) rotate(38)'
  return (
    <div aria-hidden="true" className={`trail page-container ${to === 'left' ? 'justify-start' : 'justify-end'} ${className}`}>
      <svg viewBox="0 0 360 150" className="h-auto w-52 overflow-visible sm:w-80">
        <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-10" width="380" height="170">
          <path d={PATHS[to]} pathLength="100" className="trail-draw" fill="none" stroke="#fff" strokeWidth="12" />
        </mask>
        <path
          d={PATHS[to]}
          mask={`url(#${id})`}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="1 11"
          className="stroke-graphite-muted dark:stroke-paper/45"
        />
        {plane && (
          <g transform={end} strokeWidth="2.5" strokeLinejoin="round" className="stroke-graphite dark:stroke-paper/60">
            <path d="M-20 -17 26 0-20 17-11 0z" className="fill-paper dark:fill-surface-dark" />
            <path d="M-11 0 26 0" fill="none" />
          </g>
        )}
      </svg>
    </div>
  )
}
