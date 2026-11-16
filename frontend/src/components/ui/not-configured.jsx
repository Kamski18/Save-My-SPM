import SectionLabel from './section-label'

// Shown by every account-backed page when VITE_SUPABASE_* is missing, so a build
// without keys still browses instead of erroring.
export default function NotConfigured({ overline, title, lead }) {
  return (
    <div className="page-in bg-paper dark:bg-paper-dark">
      <header className="border-b border-rule dark:border-rule-dark">
        <div className="page-container page-pad-hero">
          <SectionLabel>{overline}</SectionLabel>
          <h1 className="mt-3 max-w-3xl font-serif text-[2.8rem] leading-[0.96] tracking-[-0.035em] text-graphite dark:text-paper sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite-soft dark:text-paper/60">{lead}</p>
        </div>
      </header>
    </div>
  )
}
