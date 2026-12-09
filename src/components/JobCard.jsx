import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getCompanyAvatarStyle,
  getCompanyInitials,
  getJobTypeBadgeClass
} from '../utils/badgeStyles'
import { computeSkillMatch } from '../utils/skillMatch'

const JobCard = ({ job, isSaved = false, onToggleSave }) => {
  const { user } = useAuth()
  const skills = Array.isArray(job.skills) ? job.skills : []
  const visibleSkills = skills.slice(0, 4)
  const extraSkills = skills.length - visibleSkills.length
  const match = computeSkillMatch(skills, user?.skills)

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-sm font-bold text-white shadow-xs ${getCompanyAvatarStyle(job.company)}`}
            >
              {getCompanyInitials(job.company)}
            </div>
            <div>
              <h2 className="text-base font-bold leading-snug text-slate-900 group-hover:text-indigo-600">
                {job.title}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-slate-600">
                {job.company}
              </p>
            </div>
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              title={isSaved ? 'Remove from saved jobs' : 'Save job'}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
              className={`rounded-xl border p-2 transition ${
                isSaved
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-600'
                  : 'border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <svg
                className="h-4 w-4"
                fill={isSaved ? 'currentColor' : 'none'}
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getJobTypeBadgeClass(job.type)}`}
          >
            {job.type}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
            {job.experience}
          </span>
          {match && match.matched > 0 && (
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
              {match.matched}/{match.total} skills match
            </span>
          )}
        </div>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <svg
              className="h-4 w-4 shrink-0 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>{job.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <svg
              className="h-4 w-4 shrink-0 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
              />
            </svg>
            <span className="font-medium text-slate-800">{job.salary}</span>
          </p>
        </div>

        {visibleSkills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => {
              const isMatched = match?.matchedSet.has(skill.toLowerCase())
              return (
                <span
                  key={skill}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    isMatched
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {skill}
                </span>
              )
            })}
            {extraSkills > 0 && (
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                +{extraSkills}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <Link
          to={`/jobs/${job.id}`}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition group-hover:bg-indigo-600"
        >
          <span>View Details</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}

export default JobCard
