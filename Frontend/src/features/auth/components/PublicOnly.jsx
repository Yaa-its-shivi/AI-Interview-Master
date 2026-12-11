import { Navigate, useLocation } from "react-router"
import { useAuth } from "../hooks/useAuth"
import FullPageLoader from "../../../components/FullPageLoader"

// Login and Register are only for logged-out users; a logged-in user goes back where they came from.
export default function PublicOnly({ children }) {
    const { loading, user } = useAuth()
    const location = useLocation()

    if (loading) {
        return <FullPageLoader message="Loading..." />
    }
    if (user) {
        return <Navigate to={location.state?.from || "/"} replace />
    }
    return children
}
