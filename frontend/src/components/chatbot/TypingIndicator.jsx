export default function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-2" aria-label="Assistant is typing">
      <span className="h-2 w-2 animate-pulse-dot rounded-full bg-brand-500 [animation-delay:0ms] dark:bg-gold-400" />
      <span className="h-2 w-2 animate-pulse-dot rounded-full bg-brand-500 [animation-delay:160ms] dark:bg-gold-400" />
      <span className="h-2 w-2 animate-pulse-dot rounded-full bg-brand-500 [animation-delay:320ms] dark:bg-gold-400" />
    </div>
  )
}
