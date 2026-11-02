import { memo } from 'react'
import { parseTree } from '../lib/tree-diagram'

function TreeNodes({ nodes }) {
  return (
    <ul className="md-tree-list">
      {nodes.map((node, index) => (
        <li key={index} className="md-tree-node">
          <span className="md-tree-label">{node.text}</span>
          {node.children.length > 0 && <TreeNodes nodes={node.children} />}
        </li>
      ))}
    </ul>
  )
}

function TreeDiagram({ source }) {
  const nodes = parseTree(source)
  if (!nodes.length) return null
  return (
    <div className="md-tree">
      <TreeNodes nodes={nodes} />
    </div>
  )
}

export default memo(TreeDiagram)
