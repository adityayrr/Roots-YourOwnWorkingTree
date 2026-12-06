export default function LoadingSkeleton({ type = 'card', count = 3 }) {
  const skeletons = Array.from({ length: count })

  if (type === 'list') {
    return (
      <div className="space-y-3">
        {skeletons.map((_, i) => (
          <div
            key={i}
            className="h-12 bg-[#161B18] border border-[#242E28] rounded-lg animate-pulse"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {skeletons.map((_, i) => (
        <div
          key={i}
          className="bg-[#161B18] border border-[#242E28] rounded-xl p-5 animate-pulse"
        >
          <div className="h-4 bg-[#242E28] rounded w-3/4 mb-3" />
          <div className="h-3 bg-[#242E28] rounded w-full mb-2" />
          <div className="h-3 bg-[#242E28] rounded w-1/2" />
        </div>
      ))}
    </div>
  )
}
