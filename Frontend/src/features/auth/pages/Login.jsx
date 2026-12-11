import { useState } from "react"
import { Link } from "react-router"
import { useAuth } from "../hooks/useAuth"
import { getErrorMessage } from "../../../lib/api"
import "../style/auth.form.scss"

export default function Login() {
    const { login } = useAuth()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    // On success the user is set in AuthProvider and PublicOnly redirects away from this page.
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            await login({ email, password })
        } catch (err) {
            setError(getErrorMessage(err, "Login failed. Please try again."))
            setSubmitting(false)
        }
    }

    return (
        <main className="auth-page">
            <div className="form-container">
                <h1>Login</h1>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email</label>
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            type="email"
                            id="email"
                            name="email"
                            autoComplete="email"
                            placeholder="Enter email address"
                            required
                        />
                    </div>
                    <div className="input-group">
                        <label htmlFor="password">Password</label>
                        <input
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            type="password"
                            id="password"
                            name="password"
                            autoComplete="current-password"
                            placeholder="Enter password"
                            required
                        />
                    </div>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button type="submit" className="button primary-button" disabled={submitting}>
                        {submitting ? "Logging in..." : "Login"}
                    </button>
                </form>
                <p>Don&apos;t have an account? <Link to="/register">Register</Link></p>
            </div>
        </main>
    )
}
