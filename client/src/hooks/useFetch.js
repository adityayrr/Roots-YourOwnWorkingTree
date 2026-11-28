import { useState, useEffect, useCallback } from 'react'

export default function useFetch(apiCallFn) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await apiCallFn()
      setData(res.data)
    } catch (err) {
      setError(err.response?.data?.message || err.message)
    } finally {
      setLoading(false)
    }
  }, [apiCallFn])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { data, loading, error, refetch }
}
