function HeroSearch() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const { results, searching } = useContentSearch(query, 6)
  const boxRef = useRef(null)
  const open = searchOpen && query.trim().length > 0

  // Close on an outside click or Escape. The results are drawn in <body>
  // (portal), so a click inside them also counts as "inside".
  useEffect(() => {
    if (!searchOpen) return undefined
    const onPointerDown = (event) => {
      const inside =
        boxRef.current?.contains(event.target) || event.target.closest?.('[data-search-panel]')
      if (!inside) setSearchOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setSearchOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [searchOpen])

  const goTo = (result) => {
    setSearchOpen(false)
    navigate(`/subject/${result.subjectSlug}/${result.chapter.slug}`)
  }

  const submit = (event) => {
    event.preventDefault()
    setSearchOpen(false)
    if (results[0]) goTo(results[0])
    else navigate('/home')
  }

  return (
    <form onSubmit={submit} className="mt-7 max-w-2xl">
      <div
        ref={boxRef}
        className="flex h-12 items-center border border-rule bg-surface-light pl-4 pr-1.5 transition-colors focus-within:border-school dark:border-rule-dark dark:bg-surface-dark dark:focus-within:border-school-light"
      >
        <Search className="h-4 w-4 shrink-0 text-graphite-muted dark:text-paper/40" aria-hidden="true" />
        <input
          data-testid="landing-hero-search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setSearchOpen(true)
          }}
          onFocus={() => {
            setSearchOpen(true)
            preloadSearch()
          }}
          placeholder={COPY.hero.searchPlaceholder}
          aria-label={COPY.hero.searchPlaceholder}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-graphite outline-none focus-visible:outline-none placeholder:text-graphite-muted/75 dark:text-paper dark:placeholder:text-paper/40"
        />
        <button
          type="submit"
          className="tap inline-flex h-9 shrink-0 items-center gap-1.5 border border-graphite bg-graphite px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:border-school hover:bg-school dark:border-paper/25 dark:bg-paper dark:text-graphite dark:hover:border-school-light dark:hover:bg-school-light"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </div>

      <FloatingPanel
        anchorRef={boxRef}
        open={open}
        className="panel-in border border-rule bg-surface-light p-1 text-graphite shadow-menu dark:border-rule-dark dark:bg-surface-dark dark:text-paper print:hidden"
      >
        {searching ? (
          <div className="px-3 py-4 text-sm text-graphite-muted dark:text-paper/50">
            Searching…
          </div>
        ) : results.length === 0 ? (
          <div className="px-3 py-4 text-sm text-graphite-muted dark:text-paper/50">
            {COPY.hero.searchNoResults}
          </div>
        ) : (
          results.map((result) => (
            <button
              key={result.subjectSlug + result.chapter.slug}
              type="button"
              onClick={() => goTo(result)}
              className="tap-row flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-paper-warm dark:hover:bg-white/5"
            >
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center bg-school-50 font-serif text-[12px] font-semibold text-school dark:bg-school-light/10 dark:text-school-light">
                {String(result.chapter.id).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-graphite dark:text-paper">
                  {result.chapter.title}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-graphite-muted dark:text-paper/50">
                  {result.subjectTitle}
                </span>
              </span>
              <ChevronRight className="h-3.5 w-3.5 shrink-0 text-graphite-muted dark:text-paper/40" />
            </button>
          ))
        )}
      </FloatingPanel>
    </form>
  )
}