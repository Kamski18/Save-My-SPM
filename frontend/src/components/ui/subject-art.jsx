import { subjectKey, subjectVars } from '../../lib/subject-looks'
import { Cutout, hasCutout } from './cover-cutout'

// One flat drawing per subject, in the subject's own two colours: `--trim` for
// the shape and `--ink` for the detail on it.
const line = { fill: 'none', stroke: 'var(--ink)', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' }
const shape = { fill: 'var(--trim)' }
const detail = { fill: 'var(--ink)' }

const ART = {
  History: (
    <>
      <path d="M6 38 50 10l44 28z" style={detail} />
      <path d="M12 43h76v7H12zM16 55h11v27H16zM35 55h11v27H35zM54 55h11v27H54zM73 55h11v27H73zM6 87h88v8H6z" style={detail} />
      <circle cx="50" cy="28" r="5" style={{ fill: 'var(--cover)' }} />
    </>
  ),
  Mathematics: (
    <>
      <path fillRule="evenodd" d="M10 92V8l84 84zm17-17h28L27 47z" style={detail} />
      <path d="M10 26h9M10 42h6M10 58h9M10 74h6" style={{ ...line, stroke: 'var(--cover)' }} />
    </>
  ),
  'Additional Mathematics': (
    <>
      <path d="M14 88V62C26 62 30 18 50 18s22 38 42 26v44z" style={shape} />
      <path d="M14 8v80h80" style={line} />
      <path d="M14 62C26 62 30 18 50 18s22 38 42 26" style={line} />
    </>
  ),
  Physics: (
    <>
      <path d="M14 10h22v44a14 14 0 0 0 28 0V10h22v44a36 36 0 0 1-72 0z" style={shape} />
      <path d="M14 10h22v18H14zM64 10h22v18H64z" style={detail} />
    </>
  ),
  Chemistry: (
    <>
      <path d="M27 60h46l14 23c3 5 0 11-6 11H19c-6 0-9-6-6-11z" style={shape} />
      <path d="M40 8v28L13 83c-3 5 0 11 6 11h62c6 0 9-6 6-11L60 36V8M33 8h34" style={line} />
      <circle cx="42" cy="76" r="5" style={detail} />
      <circle cx="60" cy="68" r="3.5" style={detail} />
    </>
  ),
  Biology: (
    <>
      <path d="M50 96C4 72 10 26 50 4c40 22 46 68 0 92z" style={shape} />
      <path d="M50 22v72M50 48 34 36M50 48l16-12M50 68 30 54M50 68l20-14" style={line} />
    </>
  ),
  'Islamic Studies': (
    <>
      <path d="M50 4 64 18h18v18l14 14-14 14v18H64L50 96 36 82H18V64L4 50l14-14V18h18z" style={shape} />
      <path d="M60 30a23 23 0 1 0 8 34 19 19 0 1 1-8-34z" style={{ fill: 'var(--cover)' }} />
    </>
  ),
  'Moral Education': (
    <>
      <path d="M50 92C20 70 6 54 6 34 6 18 18 8 30 8c9 0 16 5 20 12 4-7 11-12 20-12 12 0 24 10 24 26 0 20-14 36-44 58z" style={shape} />
      <path d="M30 46l14 14 27-28" style={{ ...line, stroke: 'var(--cover)', strokeWidth: 7 }} />
    </>
  ),
  Science: (
    <>
      <path d="M50 6c19 0 32 14 32 31 0 12-6 19-12 26-3 3-4 6-4 9H34c0-3-1-6-4-9-6-7-12-14-12-26C18 20 31 6 50 6z" style={shape} />
      <path d="M40 70V52l-8-10M60 70V52l8-10M36 82h28M42 93h16" style={line} />
    </>
  ),
  Economics: (
    <>
      <path d="M8 64h16v30H8zM31 50h16v44H31zM54 38h16v56H54zM77 24h16v70H77z" style={shape} />
      <path d="M10 46 38 30l20-12 24-12M68 5l15 0-4 14" style={line} />
    </>
  ),
  English: (
    <>
      <path d="M16 12h68c6 0 10 4 10 10v40c0 6-4 10-10 10H46L24 92V72h-8C10 72 6 68 6 62V22c0-6 4-10 10-10z" style={shape} />
      <path d="M24 32h52M24 50h34" style={{ ...line, stroke: 'var(--cover)' }} />
    </>
  ),
  Geography: (
    <>
      <circle cx="50" cy="50" r="44" style={shape} />
      <path d="M50 6v88M6 50h88M50 6c-30 24-30 64 0 88M50 6c30 24 30 64 0 88" style={{ ...line, stroke: 'var(--cover)', strokeWidth: 4 }} />
    </>
  ),
  Business: (
    <>
      <path d="M34 26v-8c0-4 2-6 6-6h20c4 0 6 2 6 6v8" style={line} />
      <path d="M14 26h72c5 0 8 3 8 8v48c0 5-3 8-8 8H14c-5 0-8-3-8-8V34c0-5 3-8 8-8z" style={shape} />
      <path d="M6 54h36M58 54h36M42 47h16v14H42z" style={line} />
    </>
  ),
  Accounting: (
    <>
      <path d="M12 6h76v88H12z" style={shape} />
      <path d="M24 24h52M24 42h26M66 42h10M24 58h26M66 58h10M24 76h26M62 76h14" style={{ ...line, stroke: 'var(--cover)' }} />
    </>
  ),
}

export function SubjectArt({ name, className = '' }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
      {ART[subjectKey(name)] || ART.English}
    </svg>
  )
}

// A subject as a book. With a title it is a cover; `mini` is the same book small
// enough to lead a row. `name` is the English name, `title` what is written on it.
// `morph` lets the cover grow into the band of the page it opens.
export default function BookCover({ name, title = name, mini = false, plain = false, morph = false, className = '' }) {
  return (
    <span
      className={`cover ${mini ? 'cover-mini' : ''} ${className}`}
      style={subjectVars(name)}
      data-morph={morph ? 'band' : undefined}
    >
      {!mini && (
        <span className="cover-title" data-morph={morph ? 'title' : undefined}>
          {title}
        </span>
      )}
      {hasCutout(name) && !plain ? <Cutout name={name} mini={mini} className="cover-cutout" /> : <SubjectArt name={name} className="cover-art" />}
    </span>
  )
}
