import { FolderOpen } from 'lucide-react'

export default function EmptyState({
  icon: Icon = FolderOpen,
  title,
  description,
  actionLabel,
  actionText,
  onAction,
}) {
  const ctaText = actionLabel || actionText

  return (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center bg-[#121614] border border-[#242E28] rounded-xl">
      <div className="w-14 h-14 rounded-xl bg-[#161B18] border border-[#242E28] flex items-center justify-center mb-4">
        <Icon size={24} className="text-[#1DB954]" />
      </div>
      <h3 className="text-lg font-brand font-bold uppercase tracking-wider text-[#EAEFEA] mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-xs font-mono text-[#8F9E94] max-w-md mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {ctaText && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 text-xs font-mono font-bold bg-[#1DB954] hover:bg-[#1ED760] text-[#0A0D0B] rounded-lg transition-colors"
        >
          {ctaText}
        </button>
      )}
    </div>
  )
}
