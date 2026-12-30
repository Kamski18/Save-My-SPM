import { useId } from 'react'
import { subjectKey } from '../../lib/subject-looks'

// Covers with a figure cut out of the board, so the first page shows through.
// The figure bleeds off the bottom right corner of the cover, and light comes
// from the top left, like every other shadow on the site. Keyed by the
// subject's English name, so every place that shows its book gets the same one,
// except the home page, which keeps the plain drawings (`plain` on BookCover).
//
// `FIGURE` is traced from the owner's own line drawing, in units of 1000 to its
// page width. It runs past the right and bottom edges on purpose.
const FIGURE =
  'M116 279C113 281 112 281 107 283C99 285 100 284 100 292L100 299 97 299C92 299 88 302 84 306L82 308 80 308C78 308 78 309 77 309L76 310 76 315C77 318 78 324 79 330C82 349 82 360 79 372C76 386 75 398 77 410L78 416 84 428C91 441 94 447 97 451L99 453 99 457C99 466 102 476 107 483L108 485 110 509C114 583 119 635 125 685L127 697 146 746L165 795 165 798L165 801 160 812C145 843 131 882 131 892C131 901 135 917 141 931C145 940 160 938 180 928C184 925 184 925 187 925L190 925 194 929C199 933 200 936 200 942C200 944 199 951 199 957C199 963 199 969 198 971C196 987 198 1000 206 1012C211 1018 212 1019 223 1026C251 1046 302 1084 316 1097C335 1114 348 1138 352 1161C353 1168 354 1163 347 1257L342 1341 331 1378L320 1415 320 1430L320 1446 676 1446L1032 1446 1032 1215L1032 983 1015 983L997 983 991 980C963 964 947 958 849 926L802 910 799 907C783 888 772 871 767 857C766 853 766 853 763 851C752 842 751 837 756 818C762 799 766 779 768 770C769 766 770 761 771 759C774 749 775 741 774 726L774 716 783 706C825 664 856 625 867 603C869 598 870 600 862 585C853 567 837 536 830 525C794 460 740 422 664 407L656 405 648 406C632 406 574 407 562 408C547 408 549 408 546 412C543 415 534 430 527 442C511 471 495 511 487 542C485 552 485 551 487 558C488 563 488 566 488 569L488 572 486 575C484 579 480 582 470 589C457 598 458 597 458 603C456 632 454 653 452 661C451 664 451 664 449 665C442 670 433 680 428 687C419 699 420 703 432 712L438 717 438 720C438 722 438 725 438 726C435 736 440 750 449 759L452 762 452 766C452 769 452 769 451 770C444 781 444 790 452 799L454 802 454 806L454 809 451 813C446 823 446 826 448 836C451 843 470 854 481 854L486 854 488 856C492 861 500 868 506 871L508 872 508 876L508 879 504 881L500 883 496 883C482 882 479 881 474 875C467 866 466 866 455 865C443 864 439 863 435 859C429 855 425 854 418 853L411 852 399 846L386 839 366 812C350 790 345 783 343 782C342 780 338 777 335 774C332 771 327 768 324 766C322 764 318 761 315 759C313 757 309 754 306 752C303 749 301 748 301 747C301 746 299 743 297 739C295 735 292 730 291 728C290 724 289 723 277 707C257 683 260 686 256 684C254 683 252 683 252 682C240 652 198 555 174 500L155 458 153 443C150 422 150 423 155 409C157 403 160 395 161 390C163 385 164 380 165 378C169 370 175 346 175 340C176 326 175 325 162 314C158 311 151 305 147 301C143 298 137 293 135 291C133 289 131 287 131 287C131 286 127 282 122 280C118 278 118 278 116 279'
// In a wide band there is no cover edge to run off, so the far shoulder is
// rounded off instead.
const BUST = FIGURE.replace(
  '1032 1446 1032 1215L1032 983 1015 983L997 983 991 980',
  '1120 1446C1132 1290 1122 1130 1088 1054C1068 1012 1032 1000 991 980',
)
const SLEEVE = 'M253 684C236 716 206 749 165 798'
const VIEW = { x: 60, y: 264, w: 940, h: 1150 }
const RULES = Array.from({ length: 13 }, (_, index) => VIEW.y + 60 + index * 88)

function Merdeka({ mini, bust, className }) {
  const figure = bust ? BUST : FIGURE
  const id = useId()
  const depth = mini ? 30 : 20
  return (
    <svg viewBox={`${VIEW.x} ${VIEW.y} ${bust ? VIEW.w + 140 : VIEW.w} ${VIEW.h}`} aria-hidden="true" className={className}>
      <clipPath id={id}>
        <path d={figure} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={figure} fill="#BFB49C" />
        <g transform={`translate(${depth} ${depth * 1.3})`}>
          <path d={figure} fill="#FFFEF7" />
        </g>
        {!mini && <path d={RULES.map((y) => `M60 ${y}h1080`).join('')} stroke="#2B3A55" strokeOpacity="0.13" strokeWidth="5" />}
      </g>
      <g fill="none" stroke="#1F2A40" strokeWidth={mini ? 20 : 11} strokeLinejoin="round" strokeLinecap="round">
        <path d={figure} />
        {!mini && <path d={SLEEVE} />}
      </g>
    </svg>
  )
}

const CUTOUTS = { History: Merdeka }

export function hasCutout(name) {
  return subjectKey(name) in CUTOUTS
}

// `mini` is the simpler drawing for small books: heavier lines, no page rules.
// `bust` is the whole figure, for places without a corner to run off.
export function Cutout({ name, mini = false, bust = false, className = '' }) {
  const Drawing = CUTOUTS[subjectKey(name)]
  return Drawing ? <Drawing mini={mini} bust={bust} className={className} /> : null
}
