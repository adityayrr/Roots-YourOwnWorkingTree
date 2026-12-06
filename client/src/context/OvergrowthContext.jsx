import { createContext, useContext, useState, useEffect } from 'react'

const OvergrowthContext = createContext(null)

export function getOvergrowthLevel(itemCount) {
  if (itemCount <= 2) return 'lush'
  if (itemCount <= 5) return 'medium'
  return 'trimmed'
}

export function OvergrowthProvider({ children }) {
  const [itemCount, setOvergrowthCount] = useState(0)
  const level = getOvergrowthLevel(itemCount)

  return (
    <OvergrowthContext.Provider value={{ itemCount, level, setOvergrowthCount }}>
      {children}
    </OvergrowthContext.Provider>
  )
}

export function useOvergrowthState() {
  return useContext(OvergrowthContext)
}

export function useOvergrowth(count) {
  const context = useContext(OvergrowthContext)

  useEffect(() => {
    if (!context || count === undefined || count === null) return
    context.setOvergrowthCount(count)
  }, [count])

  return context
}

export default OvergrowthContext
