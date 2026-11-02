import test from 'node:test'
import assert from 'node:assert/strict'
import { parseTree } from './tree-diagram.js'

test('parseTree nests by indent and ignores list bullets', () => {
  const tree = parseTree(`Root
  - Branch
    Leaf
  Second
`)
  assert.deepEqual(tree, [
    {
      text: 'Root',
      children: [
        { text: 'Branch', children: [{ text: 'Leaf', children: [] }] },
        { text: 'Second', children: [] },
      ],
    },
  ])
})

test('parseTree accepts tabs and four-space indents', () => {
  const tabs = parseTree('Root\n\tA\n\t\tB\n')
  assert.equal(tabs[0].children[0].children[0].text, 'B')

  const spaces = parseTree('Root\n    A\n        B\n')
  assert.equal(spaces[0].children[0].children[0].text, 'B')
})
