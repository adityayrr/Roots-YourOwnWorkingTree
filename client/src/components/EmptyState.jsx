export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && (
        <div className="w-16 h-16 rounded-full bg-surfaceLight flex items-center justify-center mb-4">
          <Icon size={28} className="text-textSecondary" />
        </div>
      )}
      <h3 className="text-lg font-brand text-textPrimary mb-2">{title}</h3>
      {description && <p className="text-sm text-textSecondary max-w-md mb-6">{description}</p>}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 text-sm bg-accent hover:bg-accentHover text-canvas rounded-md font-medium transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
