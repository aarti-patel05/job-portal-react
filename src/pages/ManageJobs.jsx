import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ConfirmModal from '../components/ConfirmModal'
import EditJobModal from '../components/EditJobModal'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { getStatusBadgeClass } from '../utils/badgeStyles'
import { resolveFileUrl } from '../utils/fileUrl'

const STATUS_OPTIONS = ['Applied', 'Under Review', 'Shortlisted', 'Rejected']

const escapeCsv = (value) => {
  const str = String(value ?? '').replace(/"/g, '""')
  return `"${str}"`
}

const exportApplicantsCsv = (jobTitle, applicants) => {
  const headers = [
    'Name',
    'Email',
    'Phone',
    'City',
    'College',
    'Degree',
    'Passing Year',
    'Experience',
    'Skills',
    'Status',
    'Recruiter Note',
    'Applied Date'
  ]

  const rows = applicants.map((app) => [
    app.full_name,
    app.email,
    app.phone,
    app.current_city || '',
    app.college_name || '',
    app.degree || '',
    app.graduation_year || '',
    app.experience_years || '',
    app.skills || '',
    app.status,
    app.recruiter_note || '',
    new Date(app.applied_at).toLocaleDateString()
  ])

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = (jobTitle || 'applicants')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
  link.href = url
  link.download = `${safeName}-applicants.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const ManageJobs = () => {
  const { showToast } = useToast()

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [expandedJobId, setExpandedJobId] = useState(null)
  const [applicantsByJob, setApplicantsByJob] = useState({})
  const [loadingApplicants, setLoadingApplicants] = useState(false)

  const [applicantSearch, setApplicantSearch] = useState('')
  const [applicantStatusFilter, setApplicantStatusFilter] = useState('All')
  const [noteDrafts, setNoteDrafts] = useState({})

  const [editingJob, setEditingJob] = useState(null)
  const [savingEdit, setSavingEdit] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const loadMyPosts = useCallback(async () => {
    const res = await api.get('/jobs/my-posts')
    return Array.isArray(res.data) ? res.data : []
  }, [])

  useEffect(() => {
    let ignore = false

    loadMyPosts()
      .then((data) => {
        if (!ignore) {
          setJobs(data)
          setError('')
        }
      })
      .catch((err) => {
        console.error('Error loading posted jobs:', err)
        if (!ignore) {
          setError('Failed to load your posted jobs.')
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [loadMyPosts])

  const totalApplicants = useMemo(
    () => jobs.reduce((sum, job) => sum + (job.applicant_count || 0), 0),
    [jobs]
  )

  const handleToggleApplicants = async (jobId) => {
    if (expandedJobId === jobId) {
      setExpandedJobId(null)
      return
    }

    setExpandedJobId(jobId)
    setApplicantSearch('')
    setApplicantStatusFilter('All')

    if (!applicantsByJob[jobId]) {
      setLoadingApplicants(true)
      try {
        const res = await api.get(`/jobs/${jobId}/applications`)
        const list = res.data.applicants || []
        setApplicantsByJob((prev) => ({
          ...prev,
          [jobId]: list
        }))
        setNoteDrafts((prev) => {
          const next = { ...prev }
          list.forEach((app) => {
            next[app.id] = app.recruiter_note || ''
          })
          return next
        })
      } catch (err) {
        console.error('Error loading applicants:', err)
        showToast('Failed to load applicants', 'error')
      } finally {
        setLoadingApplicants(false)
      }
    }
  }

  const handleStatusUpdate = async (jobId, applicationId, status, note) => {
    try {
      const res = await api.patch(`/applications/${applicationId}/status`, {
        status,
        recruiterNote: note
      })
      setApplicantsByJob((prev) => ({
        ...prev,
        [jobId]: (prev[jobId] || []).map((app) =>
          app.id === applicationId
            ? {
                ...app,
                status: res.data.status,
                recruiter_note: res.data.recruiter_note
              }
            : app
        )
      }))
      showToast(`Updated applicant to ${status}`, 'success')
    } catch (err) {
      console.error('Error updating status:', err)
      showToast('Failed to update applicant status', 'error')
    }
  }

  const handleSaveJobEdit = async (jobId, updatedForm) => {
    setSavingEdit(true)
    try {
      const res = await api.put(`/jobs/${jobId}`, updatedForm)
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? { ...res.data.job, applicant_count: j.applicant_count }
            : j
        )
      )
      setEditingJob(null)
      showToast('Job updated successfully', 'success')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update job', 'error')
    } finally {
      setSavingEdit(false)
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    try {
      await api.delete(`/jobs/${deleteTarget.id}`)
      setJobs((prev) => prev.filter((job) => job.id !== deleteTarget.id))
      showToast('Job deleted successfully', 'info')
    } catch (err) {
      console.error('Error deleting job:', err)
      showToast(err.response?.data?.message || 'Failed to delete job', 'error')
    } finally {
      setDeleteTarget(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Recruiter ATS Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Edit openings, filter candidates, leave feedback, and export applicants to CSV
            </p>
          </div>
          <Link
            to="/post-job"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700"
          >
            + Post New Job
          </Link>
        </div>

        {/* Analytics Summary */}
        {!loading && !error && jobs.length > 0 && (
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Job Posts
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {jobs.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Applicants Received
              </p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-600">
                {totalApplicants}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Avg Applicants / Role
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-600">
                {(totalApplicants / jobs.length).toFixed(1)}
              </p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <p className="font-semibold text-rose-700">{error}</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-lg font-bold text-slate-800">
              You haven&apos;t posted any jobs yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first job opening to start receiving candidate applications.
            </p>
            <Link
              to="/post-job"
              className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Post a Job
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {jobs.map((job) => {
              const isExpanded = expandedJobId === job.id
              const allApplicants = applicantsByJob[job.id] || []
              const q = applicantSearch.trim().toLowerCase()
              const filteredApplicants = allApplicants.filter((app) => {
                const matchesStatus =
                  applicantStatusFilter === 'All' ||
                  app.status === applicantStatusFilter
                const matchesQuery =
                  !q ||
                  (app.full_name || '').toLowerCase().includes(q) ||
                  (app.college_name || '').toLowerCase().includes(q) ||
                  (app.skills || '').toLowerCase().includes(q) ||
                  (app.current_city || '').toLowerCase().includes(q)
                return matchesStatus && matchesQuery
              })

              return (
                <div
                  key={job.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                  <div className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                    <div>
                      <Link
                        to={`/jobs/${job.id}`}
                        className="text-lg font-bold text-slate-900 hover:text-indigo-600"
                      >
                        {job.title}
                      </Link>
                      <p className="mt-0.5 text-sm font-medium text-indigo-600">
                        {job.company} • {job.location}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-500">
                        {job.type} • {job.experience} • {job.salary}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleApplicants(job.id)}
                        className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        {isExpanded ? 'Hide' : 'View'} Applicants (
                        {job.applicant_count})
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingJob(job)}
                        className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(job)}
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-200 bg-slate-50 p-6">
                      {loadingApplicants && !applicantsByJob[job.id] ? (
                        <p className="text-sm text-slate-500">
                          Loading applicants...
                        </p>
                      ) : allApplicants.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          No applicants have applied to this job yet.
                        </p>
                      ) : (
                        <>
                          {/* ATS Filter & Export Bar */}
                          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-1 flex-wrap items-center gap-2.5">
                              <input
                                type="text"
                                value={applicantSearch}
                                onChange={(e) =>
                                  setApplicantSearch(e.target.value)
                                }
                                placeholder="Search candidate, college, skill, city..."
                                className="min-w-56 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-indigo-500"
                              />
                              <select
                                value={applicantStatusFilter}
                                onChange={(e) =>
                                  setApplicantStatusFilter(e.target.value)
                                }
                                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
                              >
                                <option value="All">All Statuses</option>
                                {STATUS_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                exportApplicantsCsv(
                                  job.title,
                                  filteredApplicants
                                )
                              }
                              className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                            >
                              Export CSV ({filteredApplicants.length})
                            </button>
                          </div>

                          {filteredApplicants.length === 0 ? (
                            <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                              No applicants match your filter.
                            </p>
                          ) : (
                            <div className="space-y-3">
                              {filteredApplicants.map((app) => (
                                <div
                                  key={app.id}
                                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 lg:flex-row lg:items-start"
                                >
                                  <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <p className="text-base font-bold text-slate-900">
                                        {app.full_name}
                                      </p>
                                      <span
                                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(app.status)}`}
                                      >
                                        {app.status}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-600">
                                      {app.email} • {app.phone}
                                      {app.current_city
                                        ? ` • ${app.current_city}`
                                        : ''}
                                      {app.experience_years
                                        ? ` • ${app.experience_years}`
                                        : ''}
                                    </p>
                                    {(app.college_name || app.degree) && (
                                      <p className="text-xs font-medium text-slate-700">
                                        Education: {app.degree || 'Degree'} —{' '}
                                        {app.college_name || 'College'}
                                        {app.graduation_year
                                          ? ` (${app.graduation_year})`
                                          : ''}
                                      </p>
                                    )}
                                    {app.skills && (
                                      <p className="text-xs text-slate-600">
                                        Skills: {app.skills}
                                      </p>
                                    )}
                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                      {app.resume_url && (
                                        <a
                                          href={resolveFileUrl(app.resume_url)}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                                        >
                                          <span>
                                            {app.resume_filename
                                              ? `Resume PDF: ${app.resume_filename}`
                                              : 'View Resume / Portfolio'}
                                          </span>
                                          <span aria-hidden="true">↗</span>
                                        </a>
                                      )}
                                      {app.linkedin_url && (
                                        <a
                                          href={app.linkedin_url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                                        >
                                          <span>LinkedIn / Portfolio</span>
                                          <span aria-hidden="true">↗</span>
                                        </a>
                                      )}
                                    </div>
                                    {app.cover_letter && (
                                      <p className="mt-1 text-xs italic text-slate-600">
                                        &ldquo;{app.cover_letter}&rdquo;
                                      </p>
                                    )}
                                  </div>

                                  <div className="w-full shrink-0 space-y-2 lg:w-64">
                                    <div>
                                      <label className="mb-1 block text-xs font-medium text-slate-500">
                                        Hiring Stage
                                      </label>
                                      <select
                                        value={app.status}
                                        onChange={(e) =>
                                          handleStatusUpdate(
                                            job.id,
                                            app.id,
                                            e.target.value,
                                            noteDrafts[app.id] ??
                                              app.recruiter_note ??
                                              ''
                                          )
                                        }
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500"
                                      >
                                        {STATUS_OPTIONS.map((opt) => (
                                          <option key={opt} value={opt}>
                                            {opt}
                                          </option>
                                        ))}
                                      </select>
                                    </div>

                                    <div className="flex gap-1.5">
                                      <input
                                        type="text"
                                        value={
                                          noteDrafts[app.id] ??
                                          app.recruiter_note ??
                                          ''
                                        }
                                        onChange={(e) =>
                                          setNoteDrafts((prev) => ({
                                            ...prev,
                                            [app.id]: e.target.value
                                          }))
                                        }
                                        placeholder="Note for candidate (optional)..."
                                        className="min-w-0 flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleStatusUpdate(
                                            job.id,
                                            app.id,
                                            app.status,
                                            noteDrafts[app.id] ?? ''
                                          )
                                        }
                                        className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-600"
                                      >
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {editingJob && (
        <EditJobModal
          job={editingJob}
          submitting={savingEdit}
          onClose={() => setEditingJob(null)}
          onSave={handleSaveJobEdit}
        />
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Job Posting"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete Job"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}

export default ManageJobs
