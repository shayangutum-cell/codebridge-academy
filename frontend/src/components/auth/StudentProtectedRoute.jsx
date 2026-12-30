import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function StudentProtectedRoute({ children }) {
  const { studentUser, authChecked } = useAuth()
  const location = useLocation()

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F8FF] text-sm font-semibold text-[#082B59]">
        Verifying student session...
      </div>
    )
  }

  if (!studentUser || studentUser.role !== 'STUDENT') {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
