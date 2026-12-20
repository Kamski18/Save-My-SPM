// Margin doodles. Every page gets a few, drawn in the same marker stroke as the
// landing page, and they drift gently so the paper never feels like a printout.
// They are decoration only: no text, no focus, no pointer events, and the
// animation classes switch off under prefers-reduced-motion (see index.css).
// Pass animation="none" for a doodle that is revealed by a hover instead.

const shapes = {
  star: {
    viewBox: '0 0 24 24',
    body: (
      <path d="M12 2.8l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2-5.5-3-5.5 3 1.2-6.2L3.1 9.3l6.2-.8L12 2.8Z" />
    ),
  },
  sparkle: {
    viewBox: '0 0 24 24',
    body: (
      <>
        <path d="M10 3.5c.6 3 1.9 4.3 4.9 4.9-3 .6-4.3 1.9-4.9 4.9-.6-3-1.9-4.3-4.9-4.9 3-.6 4.3-1.9 4.9-4.9Z" />
        <path d="M17.5 15.5c.3 1.4.9 2 2.3 2.3-1.4.3-2 .9-2.3 2.3-.3-1.4-.9-2-2.3-2.3 1.4-.3 2-.9 2.3-2.3Z" />
      </>
    ),
  },
  squiggle: {
    viewBox: '0 0 64 16',
    body: <path d="M2 10c5-6 10-6 15 0s10 6 15 0 10-6 15 0 9 5 15 0" />,
  },
  bulb: {
    viewBox: '0 0 24 24',
    body: (
      <>
        <path d="M12 3.2a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.2 1.1 2v.5h5v-.5c0-.8.4-1.5 1.1-2A6 6 0 0 0 12 3.2Z" />
        <path d="M9.8 19.6h4.4M10.6 21.4h2.8" />
      </>
    ),
  },
  plane: {
    viewBox: '0 0 24 24',
    body: (
      <>
        <path d="M21 3.6 3.4 11l6.6 2.4L12.8 20 21 3.6Z" />
        <path d="M21 3.6 10 13.4" />
      </>
    ),
  },
  cloud: {
    viewBox: '0 0 24 24',
    body: <path d="M7 18a4 4 0 0 1-.5-8A5.6 5.6 0 0 1 17 9.5 3.8 3.8 0 0 1 17.4 18H7Z" />,
  },
  heart: {
    viewBox: '0 0 24 24',
    body: <path d="M12 20.2S4.4 15.7 4.4 10.7a4.2 4.2 0 0 1 7.6-2.3 4.2 4.2 0 0 1 7.6 2.3c0 5-7.6 9.5-7.6 9.5Z" />,
  },
  arrow: {
    viewBox: '0 0 64 48',
    body: (
      <>
        <path d="M4 8c20 2 36 14 44 34" />
        <path d="M37 33l11 9 5-14" />
      </>
    ),
  },
  check: {
    viewBox: '0 0 24 24',
    body: <path d="M4 12.5 9.5 18 20 6.5" />,
  },
}

export function Doodle({
  shape = 'star',
  animation = 'float',
  delay = 0,
  className = '',
  strokeWidth = 2,
}) {
  const drawing = shapes[shape] ?? shapes.star
  const motion = animation === 'none' ? '' : `doodle-${animation}`

  return (
    <span aria-hidden="true" className={`pointer-events-none absolute select-none ${className}`}>
      <svg
        viewBox={drawing.viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`block h-full w-full ${motion}`}
        style={delay ? { animationDelay: `${delay}s` } : undefined}
      >
        {drawing.body}
      </svg>
    </span>
  )
}

// One arrangement, dropped into a page's hero so every screen has the same
// margin notes. Kept to the right-hand margin where heroes are empty, and only
// on wide screens so it can never sit on top of body text.
export function PageDoodles({ className = '', squiggle = true }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 hidden overflow-hidden lg:block ${className}`}
    >
      <Doodle
        shape="star"
        animation="twinkle"
        className="right-[5%] top-[18%] h-7 w-7 text-doodle-orange"
      />
      <Doodle
        shape="sparkle"
        animation="float"
        delay={1.2}
        className="right-[1.5%] top-[54%] h-5 w-5 text-doodle-blue"
      />
      {squiggle && (
        <Doodle
          shape="squiggle"
          animation="sway"
          delay={0.5}
          className="bottom-[12%] right-[11%] h-4 w-20 text-doodle-red"
        />
      )}
      <Doodle
        shape="heart"
        animation="float"
        delay={2.1}
        strokeWidth={1.8}
        className="bottom-[26%] right-[2.5%] h-4 w-4 text-doodle-purple"
      />
    </div>
  )
}
