export default function LoadingSkeleton({ type = 'card', count = 3 }) {
  const skeletons = Array.from({ length: count })

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {skeletons.map((_, i) => (
          <div key={i} className="h-12 bg-surfaceLight rounded-md animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {skeletons.map((_, i) => (
        <div key={i} className="bg-surfaceLight rounded-lg p-4 animate-pulse">
          <div className="h-4 bg-border rounded w-3/4 mb-3" />
          <div className="h-3 bg-border rounded w-full mb-2" />
          <div className="h-3 bg-border rounded w-1/2" />
        </div>
      ))}
    </div>
  )
}
