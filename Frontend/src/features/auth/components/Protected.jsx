import { Navigate, useLocation } from "react-router"
import { useAuth } from "../hooks/useAuth"
import FullPageLoader from "../../../components/FullPageLoader"

export default function Protected({ children }) {
    const { loading, user } = useAuth()
    const location = useLocation()

    if (loading) {
        return <FullPageLoader message="Loading..." />
    }
    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />
    }
    return children
}
