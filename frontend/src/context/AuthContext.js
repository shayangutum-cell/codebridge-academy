import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  fetchAdminMe,
  fetchStudentMe,
  logoutAdmin,
  logoutStudent,
} from '../services/authService'
import { ensureCsrfToken } from '../services/api'

const AuthContext = createContext(null)

async function loadAuthSnapshots() {
  try {
    await ensureCsrfToken()
  } catch {
    // Backend may still be booting
  }

  const [studentResult, adminResult] = await Promise.allSettled([
    fetchStudentMe(),
    fetchAdminMe(),
  ])

  return {
    student: studentResult.status === 'fulfilled' ? studentResult.value : null,
    admin: adminResult.status === 'fulfilled' ? adminResult.value : null,
  }
}

export function AuthProvider({ children }) {
  const [studentUser, setStudentUser] = useState(null)
  const [adminUser, setAdminUser] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)

  const refreshAuth = useCallback(async () => {
    const { student, admin } = await loadAuthSnapshots()
    setStudentUser(student)
    setAdminUser(admin)
    setAuthChecked(true)
  }, [])

  useEffect(() => {
    let cancelled = false
    loadAuthSnapshots().then(({ student, admin }) => {
      if (!cancelled) {
        setStudentUser(student)
        setAdminUser(admin)
        setAuthChecked(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  const signOutStudent = useCallback(async () => {
    try {
      await logoutStudent()
    } finally {
      setStudentUser(null)
    }
  }, [])

  const signOutAdmin = useCallback(async () => {
    try {
      await logoutAdmin()
    } finally {
      setAdminUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({
      studentUser,
      adminUser,
      authChecked,
      setStudentUser,
      setAdminUser,
      refreshAuth,
      signOutStudent,
      signOutAdmin,
    }),
    [
      studentUser,
      adminUser,
      authChecked,
      refreshAuth,
      signOutStudent,
      signOutAdmin,
    ],
  )

  return createElement(AuthContext.Provider, { value }, children)
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
