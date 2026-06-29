import { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Sparkles, User } from 'lucide-react'
import ChatMarkdown from './ChatMarkdown.jsx'
import SourceCitations from './SourceCitations.jsx'
import TypingIndicator from './TypingIndicator.jsx'

export default function MessageBubble({ role, content, sources, isStreaming }) {
  const [copied, setCopied] = useState(false)
  const isUser = role === 'user'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard API may be unavailable (e.g. insecure context); fail silently.
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {!isUser && (
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-gold-200">
          <Sparkles size={13} />
        </div>
      )}

      <div className={`group relative max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
        isUser
          ? 'bg-brand-700 text-white'
          : 'border border-ink-100 bg-white text-ink-800 dark:border-ink-700 dark:bg-ink-800 dark:text-ink-100'
      }`}>
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm leading-relaxed">{content}</p>
        ) : isStreaming && !content ? (
          <TypingIndicator />
        ) : (
          <>
            <ChatMarkdown text={content} />
            {!isStreaming && content && (
              <button
                onClick={handleCopy}
                className="mt-1.5 flex items-center gap-1 text-[11px] text-ink-400 opacity-0 transition group-hover:opacity-100 hover:text-brand-700 dark:text-ink-500 dark:hover:text-gold-300"
              >
                {copied ? <Check size={11} /> : <Copy size={11} />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
            {!isStreaming && <SourceCitations sources={sources} />}
          </>
        )}
      </div>

      {isUser && (
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-200 text-ink-600 dark:bg-ink-700 dark:text-ink-300">
          <User size={13} />
        </div>
      )}
    </motion.div>
  )
}
