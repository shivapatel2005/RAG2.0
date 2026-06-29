/**
 * Minimal markdown-ish renderer for chat messages: handles **bold**, *italic*,
 * `inline code`, bullet/numbered lists, and paragraph breaks. Deliberately
 * lightweight (no external markdown lib) since LLM chat output rarely needs
 * more than this, and the project's React libs are limited to what's
 * available in this build (no react-markdown).
 */
function renderInline(text, keyPrefix) {
  const nodes = []
  // Split on bold/italic/code tokens while keeping the delimiters via regex groups.
  const tokenRe = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g
  const parts = text.split(tokenRe)
  parts.forEach((part, i) => {
    if (!part) return
    const key = `${keyPrefix}-${i}`
    if (part.startsWith('**') && part.endsWith('**')) {
      nodes.push(<strong key={key}>{part.slice(2, -2)}</strong>)
    } else if (part.startsWith('`') && part.endsWith('`')) {
      nodes.push(
        <code key={key} className="rounded bg-ink-100 px-1.5 py-0.5 font-mono text-[0.85em] dark:bg-ink-800">
          {part.slice(1, -1)}
        </code>,
      )
    } else if (part.startsWith('*') && part.endsWith('*') && !part.startsWith('**')) {
      nodes.push(<em key={key}>{part.slice(1, -1)}</em>)
    } else {
      nodes.push(part)
    }
  })
  return nodes
}

export default function ChatMarkdown({ text }) {
  if (!text) return null
  const lines = text.split('\n')
  const blocks = []
  let listBuffer = []
  let listType = null

  const flushList = (key) => {
    if (listBuffer.length === 0) return
    const Tag = listType === 'ol' ? 'ol' : 'ul'
    blocks.push(
      <Tag key={key} className={`my-1.5 ml-4 space-y-1 ${listType === 'ol' ? 'list-decimal' : 'list-disc'}`}>
        {listBuffer.map((item, i) => (
          <li key={i}>{renderInline(item, `li-${key}-${i}`)}</li>
        ))}
      </Tag>,
    )
    listBuffer = []
    listType = null
  }

  lines.forEach((line, idx) => {
    const bulletMatch = line.match(/^\s*[-*]\s+(.*)/)
    const numberedMatch = line.match(/^\s*\d+\.\s+(.*)/)

    if (bulletMatch) {
      if (listType !== 'ul') flushList(`flush-${idx}`)
      listType = 'ul'
      listBuffer.push(bulletMatch[1])
    } else if (numberedMatch) {
      if (listType !== 'ol') flushList(`flush-${idx}`)
      listType = 'ol'
      listBuffer.push(numberedMatch[1])
    } else {
      flushList(`flush-${idx}`)
      if (line.trim() === '') {
        blocks.push(<div key={`sp-${idx}`} className="h-2" />)
      } else {
        blocks.push(
          <p key={`p-${idx}`} className="leading-relaxed">
            {renderInline(line, `p-${idx}`)}
          </p>,
        )
      }
    }
  })
  flushList('flush-end')

  return <div className="space-y-0.5 text-sm">{blocks}</div>
}
