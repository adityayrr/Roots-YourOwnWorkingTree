import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const WorkspaceContext = createContext(null)

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState([])
  const [activeWorkspace, setActiveWorkspaceState] = useState(() => {
    const stored = localStorage.getItem('activeWorkspace')
    return stored ? JSON.parse(stored) : null
  })

  const fetchWorkspaces = async () => {
    try {
      const res = await api.get('/workspaces')
      const list = Array.isArray(res.data) ? res.data : (res.data.workspaces || [])
      setWorkspaces(list)
      if (list.length > 0 && !activeWorkspace) {
        const stored = localStorage.getItem('activeWorkspace')
        if (stored) {
          const parsed = JSON.parse(stored)
          const found = list.find(w => w._id === parsed._id)
          if (found) {
            setActiveWorkspaceState(found)
          } else {
            setActiveWorkspaceState(list[0])
            localStorage.setItem('activeWorkspace', JSON.stringify(list[0]))
          }
        } else {
          setActiveWorkspaceState(list[0])
          localStorage.setItem('activeWorkspace', JSON.stringify(list[0]))
        }
      }
      return list
    } catch (err) {
      return []
    }
  }

  const setActiveWorkspace = (workspace) => {
    setActiveWorkspaceState(workspace)
    if (workspace) {
      localStorage.setItem('activeWorkspace', JSON.stringify(workspace))
    } else {
      localStorage.removeItem('activeWorkspace')
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      fetchWorkspaces()
    }
  }, [])

  return (
    <WorkspaceContext.Provider
      value={{
        activeWorkspace,
        setActiveWorkspace,
        workspaces,
        setWorkspaces,
        fetchWorkspaces,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace() {
  return useContext(WorkspaceContext)
}

export default WorkspaceContext
