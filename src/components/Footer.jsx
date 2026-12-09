import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Link to="/" className="text-xl font-extrabold text-white">
            Job<span className="text-indigo-400">Portal</span>
          </Link>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
            A modern full-stack career platform connecting job seekers with verified tech companies and enabling recruiters to hire faster.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            For Candidates
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/jobs" className="hover:text-white">
                Browse All Jobs
              </Link>
            </li>
            <li>
              <Link to="/saved-jobs" className="hover:text-white">
                Saved Jobs
              </Link>
            </li>
            <li>
              <Link to="/applications" className="hover:text-white">
                My Applications
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-white">
                Profile &amp; Saved Resume
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            For Employers
          </h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link to="/post-job" className="hover:text-white">
                Post a New Job
              </Link>
            </li>
            <li>
              <Link to="/manage-jobs" className="hover:text-white">
                Manage Posted Jobs
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-white">
                Recruiter Sign In
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 px-6 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} JobPortal. Built with React, Tailwind CSS, Express & MySQL.
      </div>
    </footer>
  )
}

export default Footer
