import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ApplyModal from '../components/ApplyModal'
import ConfirmModal from '../components/ConfirmModal'
import EditJobModal from '../components/EditJobModal'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import {
  getCompanyAvatarStyle,
  getCompanyInitials,
  getJobTypeBadgeClass
} from '../utils/badgeStyles'
import { computeSkillMatch } from '../utils/skillMatch'

const JobDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [applyModalOpen, setApplyModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)

  useEffect(() => {
    let ignore = false

    api
      .get(`/jobs/${id}`)
      .then((response) => {
        if (!ignore) {
          setJob(response.data)
          setError('')
        }
      })
      .catch((err) => {
        console.error('Error fetching job details:', err)
        if (!ignore) {
          setError(
            err.response?.status === 404
              ? 'Job not found.'
              : 'Failed to load job details.'
          )
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [id])

  const handleToggleSave = async () => {
    if (!job) return
    try {
      const res = await api.post(`/saved-jobs/${job.id}`)
      setJob((prev) => ({ ...prev, isSaved: res.data.saved }))
      showToast(
        res.data.saved ? 'Job saved to bookmarks' : 'Removed from saved jobs',
        'success'
      )
    } catch (err) {
      console.error('Error saving job:', err)
      showToast('Could not update saved status', 'error')
    }
  }

  const handleApplySubmit = async (payload) => {
    setSubmitting(true)
    try {
      const res = await api.post(`/jobs/${id}/apply`, payload)
      setJob((prev) => ({
        ...prev,
        hasApplied: true,
        applicationStatus: 'Applied'
      }))
      setApplyModalOpen(false)
      showToast(res.data.message || 'Application submitted!', 'success')
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to submit application.',
        'error'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleSaveEdit = async (jobId, updatedForm) => {
    setSavingEdit(true)
    try {
      const res = await api.put(`/jobs/${jobId}`, updatedForm)
      setJob((prev) => ({ ...prev, ...res.data.job }))
      setEditModalOpen(false)
      showToast('Job posting updated!', 'success')
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update job.', 'error')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`/jobs/${id}`)
      setDeleteModalOpen(false)
      showToast('Job posting deleted', 'success')
      navigate('/jobs')
    } catch (err) {
      setDeleteModalOpen(false)
      showToast(
        err.response?.data?.message || 'Failed to delete job.',
        'error'
      )
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-center text-slate-600">
        Loading job details...
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-center">
        <p className="text-lg font-semibold text-rose-600">
          {error || 'Job not found.'}
        </p>
        <Link
          to="/jobs"
          className="mt-6 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Back to Jobs
        </Link>
      </div>
    )
  }

  const isOwner = user?.id && job.posted_by === user.id
  const skillMatch = computeSkillMatch(job.skills, user?.skills)

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/jobs"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          ← Back to all jobs
        </Link>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xs lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-bold text-white shadow-sm ${getCompanyAvatarStyle(job.company)}`}
                >
                  {getCompanyInitials(job.company)}
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                    {job.title}
                  </h1>
                  <p className="mt-1 text-base font-semibold text-indigo-600">
                    {job.company}
                  </p>
                </div>
              </div>

              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${getJobTypeBadgeClass(job.type)}`}
              >
                {job.type}
              </span>
            </div>

            <div className="mt-6">
              <h2 className="text-lg font-bold text-slate-900">
                Job Description
              </h2>
              <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">
                {job.description}
              </p>
            </div>

            <div className="mt-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  Required Skills
                </h2>
                {skillMatch && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {skillMatch.matched} of {skillMatch.total} skills match your profile ({skillMatch.percent}%)
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(job.skills || []).map((skill) => {
                  const matched = skillMatch?.matchedSet.has(skill.toLowerCase())
                  return (
                    <span
                      key={skill}
                      className={`rounded-xl border px-3.5 py-1.5 text-sm font-medium ${
                        matched
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-indigo-100 bg-indigo-50 text-indigo-700'
                      }`}
                    >
                      {skill} {matched ? '✓' : ''}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Sticky Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-base font-bold text-slate-900">
                Job Overview
              </h2>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Location</dt>
                  <dd className="font-semibold text-slate-900">{job.location}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Experience</dt>
                  <dd className="font-semibold text-slate-900">
                    {job.experience}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Job Type</dt>
                  <dd className="font-semibold text-slate-900">{job.type}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Salary</dt>
                  <dd className="font-semibold text-slate-900">{job.salary}</dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                {job.hasApplied ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                    <p className="text-sm font-bold text-emerald-900">
                      Applied ✓ ({job.applicationStatus || 'Applied'})
                    </p>
                    <Link
                      to="/applications"
                      className="mt-2 inline-block text-xs font-semibold text-emerald-700 underline"
                    >
                      Track in My Applications
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setApplyModalOpen(true)}
                    className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700"
                  >
                    Apply Now
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleSave}
                  className={`w-full rounded-xl border py-2.5 text-sm font-semibold transition ${
                    job.isSaved
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {job.isSaved ? 'Saved in Bookmarks ✓' : 'Save for Later'}
                </button>
              </div>
            </div>

            {isOwner && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-sm font-bold text-slate-900">
                  Recruiter Controls
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  You posted this opening.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    to="/manage-jobs"
                    className="rounded-xl bg-slate-900 py-2.5 text-center text-sm font-semibold text-white hover:bg-slate-800"
                  >
                    Manage &amp; View Applicants
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(true)}
                    className="rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Edit Job Posting
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteModalOpen(true)}
                    className="rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Delete Job Posting
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      {applyModalOpen && (
        <ApplyModal
          open={applyModalOpen}
          jobTitle={job.title}
          company={job.company}
          user={user}
          submitting={submitting}
          onClose={() => setApplyModalOpen(false)}
          onSubmit={handleApplySubmit}
        />
      )}

      {editModalOpen && (
        <EditJobModal
          job={job}
          submitting={savingEdit}
          onClose={() => setEditModalOpen(false)}
          onSave={handleSaveEdit}
        />
      )}

      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Job Posting"
        message={`Are you sure you want to permanently delete "${job.title}"? All associated applications will also be removed.`}
        confirmText="Delete Job"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  )
}

export default JobDetails
