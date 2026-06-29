const SUGGESTIONS = [
  'What programs does NNRG offer?',
  'Tell me about the library timings and rules',
  'What bus routes are available and what is the fee?',
  'What accreditations does NNRG have?',
  'How do I contact the placement cell?',
]

export default function SuggestedQuestions({ onPick }) {
  return (
    <div className="px-4 pb-3">
      <p className="mb-2 text-xs font-medium text-ink-400 dark:text-ink-500">Try asking:</p>
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((q) => (
          <button
            key={q}
            onClick={() => onPick(q)}
            className="rounded-full border border-ink-200 px-3 py-1.5 text-xs text-ink-600 transition hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700 dark:border-ink-700 dark:text-ink-300 dark:hover:border-gold-500 dark:hover:bg-ink-800 dark:hover:text-gold-300"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}
