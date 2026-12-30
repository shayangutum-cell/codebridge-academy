import { createContext, createElement, useCallback, useContext, useMemo, useState } from 'react'
import { resolveCourseName } from '../data/courses'

const AdmissionModalContext = createContext(null)

export function AdmissionModalProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)
  const [preselectedCourse, setPreselectedCourse] = useState('')

  const openModal = useCallback((courseIdentifier = '') => {
    const resolved = resolveCourseName(courseIdentifier)
    const fallback =
      typeof courseIdentifier === 'string' ? courseIdentifier.trim() : ''
    setPreselectedCourse(resolved || fallback)
    setIsOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setIsOpen(false)
  }, [])

  const value = useMemo(
    () => ({
      isOpen,
      preselectedCourse,
      openModal,
      closeModal,
    }),
    [isOpen, preselectedCourse, openModal, closeModal],
  )

  return createElement(AdmissionModalContext.Provider, { value }, children)
}

export function useAdmissionModal() {
  const context = useContext(AdmissionModalContext)
  if (!context) {
    throw new Error('useAdmissionModal must be used within an AdmissionModalProvider')
  }
  return context
}
