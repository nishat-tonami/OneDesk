import { Navigate } from 'react-router-dom'
import { getCurrentStaffUser } from '../../services/mockAuth.js'

export default function ProtectedStaffRoute({ children, allowedRoles }) {
    const staffUser = getCurrentStaffUser()

    // Not logged in
    if (!staffUser) {
        return <Navigate to="/login" replace />
    }

    // No role restriction specified
    if (!allowedRoles || allowedRoles.length === 0) {
        return children
    }

    // Logged in, but wrong role
    if (!allowedRoles.includes(staffUser.role)) {
        return (
            <Navigate
                to={staffUser.role === 'controller' ? '/staff/controller/dashboard' : '/staff/dashboard'}
                replace
            />
        )
    }

    return children
}