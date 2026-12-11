import { createBrowserRouter, Navigate } from "react-router"
import Login from "./features/auth/pages/Login"
import Register from "./features/auth/pages/Register"
import Protected from "./features/auth/components/Protected"
import PublicOnly from "./features/auth/components/PublicOnly"
import Home from "./features/interview/pages/Home"
import Interview from "./features/interview/pages/Interview"

export const router = createBrowserRouter([
    {
        path: "/login",
        element: <PublicOnly><Login /></PublicOnly>,
    },
    {
        path: "/register",
        element: <PublicOnly><Register /></PublicOnly>,
    },
    {
        path: "/",
        element: <Protected><Home /></Protected>,
    },
    {
        path: "/interview/:interviewId",
        element: <Protected><Interview /></Protected>,
    },
    {
        path: "*",
        element: <Navigate to="/" replace />,
    },
])
