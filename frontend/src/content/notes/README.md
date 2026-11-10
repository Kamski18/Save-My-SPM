# Save My SPM — notes vault

This folder is opened in Obsidian **as the vault**, and it is also the site's
content: `frontend/src/content/notes`. A change saved here is a change to the
site, no export step.

## House rules

- **Don't rename or move a note file.** The chapter JSON points at each note by
  path (`notesFile`), so a rename silently drops the note from the site.
- `images/` is a directory link to `frontend/public/images`. That is why
  `/images/…` links in a note render both here and on the site.
- Pasting a picture: Settings → Files and links → set **Attachment folder
  path** to `images`, so the file lands in `public/images` where the site can
  serve it.
- **Rewording a sentence can drop a reader's highlight.** Highlights are anchored
  to the exact words and their Nth occurrence in the topic, so fix formatting
  without rewriting the sentence if you can.
- Every diagram that draws letter symbols gets a `\center{**Symbols:** $I$ = current; …}`
  line directly under it (`**Simbol:**` in the BM mirror), so a symbol is explained
  before the text uses it.

## Site-only syntax you'll see

| In the note | Meaning on the site | In Obsidian |
| --- | --- | --- |
| `$V = IR$` | LaTeX, rendered at build time | renders as maths |
| `\center{…}` | centres the block | shows literally |
| `![alt](/images/x.svg =0.55x)` | image scaled to 55% width | shows literally, image still renders |

Notes are written in Markdown with HTML allowed, so tables, callouts and
`**bold**` all behave normally.
