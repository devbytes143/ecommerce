import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function AdminRoute({ children }) {
    const { isAuthenticated, user } = useAuth()

    // If not logged in, go to login page
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    // Check whether the logged-in user is an admin
    const role = String(user?.role ?? '').toUpperCase()

    if (role !== 'ADMIN') {
        return <Navigate to="/" replace />
    }

    return children
}

export default AdminRoute