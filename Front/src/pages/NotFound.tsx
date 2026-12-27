import { Link } from "react-router-dom"


export default function NotFound() {

    return (
        <div className="flex flex-col items-center justify-center h-screen gap-4">
            <h1 className="page-title">We could not find that page</h1>
            <p>The link may be old or misspelled.</p>
            <Link to="/dashboard" className="btn-primary">
                Go to dashboard
            </Link>
        </div>
    )
}