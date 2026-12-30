// Titles are cut to this length when they are saved.
const LONGEST = 140

// `title` in the other language when it is exactly one of `names` ({ en, ms }),
// otherwise as it is.
export function matchTitle(title, names, lang) {
  const saved = (name) => name.trim().slice(0, LONGEST)
  const found = names.find((name) => saved(name.en) === title || saved(name.ms) === title)
  return found ? found[lang] ?? found.en : title
}
