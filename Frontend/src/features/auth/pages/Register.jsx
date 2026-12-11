import { useState } from "react"
import { Link } from "react-router"
import { useAuth } from "../hooks/useAuth"
import { getErrorMessage } from "../../../lib/api"
import "../style/auth.form.scss"

export default function Register() {
    const { register } = useAuth()
    const [username, setUsername] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    // The backend logs the new user in, so PublicOnly redirects to the home page on success.
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            await register({ username, email, password })
        } catch (err) {
            setError(getErrorMessage(err, "Registration failed. Please try again."))
            setSubmitting(false)
        }
    }

    return (
        <main className="auth-page">
            <div className="form-container">
                <h1>Register</h1>
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="username">Username</label>
                        <input
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            type="text"
                            id="username"
                            name="username"
                            autoComplete="username"
                            placeholder="Choose a unique username"
                            minLength={3}
                            maxLength={30}
                            required
                        />
                    </div>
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
                            autoComplete="new-password"
                            placeholder="At least 8 characters"
                            minLength={8}
                            maxLength={72}
                            required
                        />
                    </div>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button type="submit" className="button primary-button" disabled={submitting}>
                        {submitting ? "Creating account..." : "Register"}
                    </button>
                </form>
                <p>Already have an account? <Link to="/login">Login</Link></p>
            </div>
        </main>
    )
}
