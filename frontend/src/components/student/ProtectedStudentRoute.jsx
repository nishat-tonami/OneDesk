import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../../services/mockAuth.js'

export default function ProtectedStudentRoute({ children }) {
  const user = getCurrentUser()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}
