import { useCallback, useEffect, useMemo, useState } from "react"
import { AuthContext } from "../auth.context"
import * as authApi from "../services/auth.api"
import { setUnauthorizedHandler } from "../../../lib/api"

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let cancelled = false
        setUnauthorizedHandler(() => setUser(null))

        authApi.getMe()
            .then((data) => {
                if (!cancelled) setUser(data.user)
            })
            .catch(() => {
                // Not logged in yet; the user stays null.
            })
            .finally(() => {
                if (!cancelled) setLoading(false)
            })

        return () => {
            cancelled = true
            setUnauthorizedHandler(null)
        }
    }, [])

    const login = useCallback(async (credentials) => {
        const data = await authApi.login(credentials)
        setUser(data.user)
        return data.user
    }, [])

    const register = useCallback(async (details) => {
        const data = await authApi.register(details)
        setUser(data.user)
        return data.user
    }, [])

    const logout = useCallback(async () => {
        try {
            await authApi.logout()
        } finally {
            setUser(null)
        }
    }, [])

    const value = useMemo(
        () => ({ user, loading, login, register, logout }),
        [user, loading, login, register, logout]
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
