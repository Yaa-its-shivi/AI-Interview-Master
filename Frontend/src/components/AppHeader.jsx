import { useState } from "react"
import { Link } from "react-router"
import { useAuth } from "../features/auth/hooks/useAuth"

export default function AppHeader() {
    const { user, logout } = useAuth()
    const [loggingOut, setLoggingOut] = useState(false)

    const handleLogout = async () => {
        setLoggingOut(true)
        try {
            await logout()
        } catch {
            // The session is cleared locally even if the request fails.
        }
    }

    return (
        <header className="app-header">
            <Link to="/" className="app-header__brand">
                Interview<span className="highlight">AI</span>
            </Link>
            <div className="app-header__user">
                <span className="app-header__name">{user?.username}</span>
                <button type="button" className="button secondary-button" onClick={handleLogout} disabled={loggingOut}>
                    {loggingOut ? "Logging out..." : "Logout"}
                </button>
            </div>
        </header>
    )
}
