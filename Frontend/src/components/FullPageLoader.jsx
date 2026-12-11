import { useEffect, useState } from "react"

function ElapsedTime() {
    const [seconds, setSeconds] = useState(0)

    useEffect(() => {
        const id = setInterval(() => setSeconds((s) => s + 1), 1000)
        return () => clearInterval(id)
    }, [])

    const minutes = Math.floor(seconds / 60)
    const rest = String(seconds % 60).padStart(2, "0")
    return <p className="full-page-message__elapsed">Elapsed: {minutes}:{rest}</p>
}

export default function FullPageLoader({ message = "Loading...", hint, showElapsed = false }) {
    return (
        <main className="full-page-message" aria-busy="true">
            <span className="spinner" aria-hidden="true" />
            <h1>{message}</h1>
            {hint && <p className="full-page-message__hint">{hint}</p>}
            {showElapsed && <ElapsedTime />}
        </main>
    )
}
