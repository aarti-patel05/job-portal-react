import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <div className="flex min-h-[calc(100vh-140px)] flex-col items-center justify-center bg-slate-50 px-6 py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700"
      >
        Go Back Home
      </Link>
    </div>
  )
}

export default NotFound
