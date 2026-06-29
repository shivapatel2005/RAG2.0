import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Trash2, Sparkles, Moon, Sun, Wifi, WifiOff } from 'lucide-react'
import MessageBubble from './MessageBubble.jsx'
import SuggestedQuestions from './SuggestedQuestions.jsx'
import { streamChatMessage, fetchHealth } from '../../utils/api.js'
import { useTheme } from '../../context/ThemeContext.jsx'

const WELCOME = {
  role: 'assistant',
  content:
    "Hi! I'm the NNRG College Assistant. I answer questions using NNRG's official documents only — ask me about admissions, courses, transport, library, placements, and more.",
  sources: [],
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [backendStatus, setBackendStatus] = useState('unknown') // 'ok' | 'down' | 'unknown'
  const { theme, toggleTheme } = useTheme()
  const scrollRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    fetchHealth()
      .then(() => setBackendStatus('ok'))
      .catch(() => setBackendStatus('down'))
  }, [open])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, streaming])

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150)
  }, [open])

  const handleSend = async (overrideText) => {
    const text = (overrideText ?? input).trim()
    if (!text || streaming) return

    const userMsg = { role: 'user', content: text }
    const history = messages
      .filter((m) => m !== WELCOME)
      .map((m) => ({ role: m.role, content: m.content }))

    setMessages((prev) => [...prev, userMsg, { role: 'assistant', content: '', sources: [], streaming: true }])
    setInput('')
    setStreaming(true)

    await streamChatMessage(
      text,
      history,
      (tokenChunk) => {
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          next[next.length - 1] = { ...last, content: last.content + tokenChunk }
          return next
        })
      },
      (_fullText) => {
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = { ...next[next.length - 1], streaming: false }
          return next
        })
        setStreaming(false)
        setBackendStatus('ok')
      },
      (_err) => {
        setMessages((prev) => {
          const next = [...prev]
          next[next.length - 1] = {
            role: 'assistant',
            content:
              "I'm having trouble reaching the college assistant backend right now. Please make sure the backend server is running, or try again in a moment.",
            sources: [],
            streaming: false,
          }
          return next
        })
        setStreaming(false)
        setBackendStatus('down')
      },
    )
  }

  const handleClear = () => setMessages([WELCOME])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.92 }}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-white shadow-float transition hover:bg-brand-800 sm:bottom-6 sm:right-6"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={22} />
            </motion.span>
          ) : (
            <motion.span key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle size={22} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed bottom-[5.5rem] right-5 z-50 flex h-[min(640px,calc(100vh-7rem))] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-float dark:border-ink-700 dark:bg-ink-900 sm:bottom-24 sm:right-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-ink-100 bg-gradient-to-r from-brand-700 to-brand-800 px-4 py-3.5 dark:border-ink-700">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-gold-200">
                  <Sparkles size={15} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">NNRG Assistant</p>
                  <p className="flex items-center gap-1 text-[11px] text-brand-100">
                    {backendStatus === 'ok' ? <Wifi size={10} /> : backendStatus === 'down' ? <WifiOff size={10} /> : null}
                    {backendStatus === 'ok' ? 'Online' : backendStatus === 'down' ? 'Backend unreachable' : 'Connecting…'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={toggleTheme} aria-label="Toggle theme" className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white">
                  {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                </button>
                <button onClick={handleClear} aria-label="Clear chat" className="rounded-lg p-2 text-white/80 transition hover:bg-white/10 hover:text-white">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="scrollbar-thin flex-1 space-y-4 overflow-y-auto bg-ink-50/40 px-4 py-4 dark:bg-ink-950/40">
              {messages.map((m, i) => (
                <MessageBubble key={i} role={m.role} content={m.content} sources={m.sources} isStreaming={m.streaming} />
              ))}
            </div>

            {messages.length === 1 && <SuggestedQuestions onPick={(q) => handleSend(q)} />}

            {/* Input */}
            <div className="border-t border-ink-100 bg-white p-3 dark:border-ink-700 dark:bg-ink-900">
              <div className="flex items-end gap-2 rounded-xl border border-ink-200 bg-ink-50 px-3 py-2 focus-within:border-brand-400 dark:border-ink-700 dark:bg-ink-800">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  placeholder="Ask about NNRG..."
                  className="flex-1 resize-none bg-transparent text-sm text-ink-800 placeholder:text-ink-400 focus:outline-none dark:text-ink-100"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={!input.trim() || streaming}
                  aria-label="Send message"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white transition disabled:opacity-40 enabled:hover:bg-brand-800"
                >
                  <Send size={14} />
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-ink-400 dark:text-ink-500">
                Answers are grounded only in official NNRG documents.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
