import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmModal from '../components/ConfirmModal'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getStatusBadgeClass } from '../utils/badgeStyles'
import { resolveFileUrl } from '../utils/fileUrl'

const Applications = () => {
  const { showToast } = useToast()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [withdrawTarget, setWithdrawTarget] = useState(null)

  const loadApplications = useCallback(async () => {
    const res = await api.get('/applications/me')
    return Array.isArray(res.data) ? res.data : []
  }, [])

  useEffect(() => {
    let ignore = false

    loadApplications()
      .then((data) => {
        if (!ignore) {
          setApplications(data)
          setError('')
        }
      })
      .catch((err) => {
        console.error('Error loading applications:', err)
        if (!ignore) {
          setError('Failed to load your applications.')
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [loadApplications])

  const handleRetry = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await loadApplications()
      setApplications(data)
    } catch (err) {
      console.error('Error loading applications:', err)
      setError('Failed to load your applications.')
    } finally {
      setLoading(false)
    }
  }

  const confirmWithdraw = async () => {
    if (!withdrawTarget) return
    try {
      await api.delete(`/applications/${withdrawTarget.id}`)
      setApplications((prev) =>
        prev.filter((item) => item.id !== withdrawTarget.id)
      )
      showToast('Application withdrawn', 'info')
    } catch (err) {
      console.error('Error withdrawing application:', err)
      showToast(
        err.response?.data?.message || 'Failed to withdraw application.',
        'error'
      )
    } finally {
      setWithdrawTarget(null)
    }
  }

  const stats = useMemo(() => {
    return {
      total: applications.length,
      reviewing: applications.filter((a) => a.status === 'Under Review').length,
      shortlisted: applications.filter((a) => a.status === 'Shortlisted').length
    }
  }, [applications])

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              My Applications
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track the real-time status of every role you applied for
            </p>
          </div>
          <Link
            to="/jobs"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700"
          >
            Browse More Jobs
          </Link>
        </div>

        {/* Summary Cards */}
        {!loading && !error && applications.length > 0 && (
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Applied
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {stats.total}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Under Review
              </p>
              <p className="mt-1 text-2xl font-extrabold text-amber-600">
                {stats.reviewing}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Shortlisted
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                {stats.shortlisted}
              </p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <p className="font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-lg font-bold text-slate-800">
              You haven&apos;t applied to any jobs yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Explore open positions and submit your first application.
            </p>
            <Link
              to="/jobs"
              className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Explore Jobs
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-indigo-200 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to={`/jobs/${app.job_id}`}
                      className="text-lg font-bold text-slate-900 hover:text-indigo-600"
                    >
                      {app.job_title}
                    </Link>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(app.status)}`}
                    >
                      {app.status}
                    </span>
                  </div>

                  <p className="mt-1 text-sm font-semibold text-indigo-600">
                    {app.company} • {app.location}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-500">
                    {app.type} • {app.salary} • Applied on{' '}
                    {new Date(app.applied_at).toLocaleDateString()}
                  </p>
                  {app.college_name && (
                    <p className="mt-1 text-xs text-slate-600">
                      {app.degree} • {app.college_name}
                      {app.graduation_year ? ` (${app.graduation_year})` : ''}
                      {app.current_city ? ` • ${app.current_city}` : ''}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {app.resume_url && (
                      <a
                        href={resolveFileUrl(app.resume_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <span>{app.resume_filename || 'View Submitted Resume'}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                    {app.linkedin_url && (
                      <a
                        href={app.linkedin_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                      >
                        <span>Profile Link</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    )}
                  </div>
                  {app.recruiter_note && (
                    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
                      <span className="font-semibold">Recruiter Note:</span>{' '}
                      {app.recruiter_note}
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <Link
                    to={`/jobs/${app.job_id}`}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    View Job
                  </Link>
                  <button
                    type="button"
                    onClick={() => setWithdrawTarget(app)}
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Withdraw
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(withdrawTarget)}
        title="Withdraw Application"
        message={`Withdraw your application for "${withdrawTarget?.job_title}" at ${withdrawTarget?.company}?`}
        confirmText="Withdraw"
        destructive
        onConfirm={confirmWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />
    </div>
  )
}

export default Applications
