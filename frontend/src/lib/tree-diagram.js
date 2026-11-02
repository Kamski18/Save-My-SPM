// Parses the indented outline inside a ```tree fence. Depth comes from the
// indent difference between lines, so two spaces, four spaces and tabs all
// work without the note author counting columns.
export function parseTree(source) {
  const roots = []
  const stack = [{ indent: -1, children: roots }]

  for (const raw of String(source).split('\n')) {
    const line = raw.replace(/\t/g, '  ')
    const text = line.trim().replace(/^[-*+]\s+/, '')
    if (!text) continue

    const indent = line.length - line.trimStart().length
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop()
    }

    const node = { text, children: [] }
    stack[stack.length - 1].children.push(node)
    stack.push({ indent, children: node.children })
  }

  return roots
}
