import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import JobCard from '../components/JobCard'
import JobCardSkeleton from '../components/JobCardSkeleton'
import { useToast } from '../context/ToastContext'
import api from '../services/api'

const SavedJobs = () => {
  const { showToast } = useToast()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadSavedJobs = useCallback(async () => {
    const res = await api.get('/saved-jobs')
    return Array.isArray(res.data) ? res.data : []
  }, [])

  useEffect(() => {
    let ignore = false

    loadSavedJobs()
      .then((data) => {
        if (!ignore) {
          setJobs(data)
          setError('')
        }
      })
      .catch((err) => {
        console.error('Error loading saved jobs:', err)
        if (!ignore) {
          setError('Failed to load saved jobs.')
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [loadSavedJobs])

  const handleRetry = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await loadSavedJobs()
      setJobs(data)
    } catch (err) {
      console.error('Error loading saved jobs:', err)
      setError('Failed to load saved jobs.')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleSave = async (jobId) => {
    try {
      const res = await api.post(`/saved-jobs/${jobId}`)
      if (!res.data.saved) {
        setJobs((prev) => prev.filter((job) => job.id !== jobId))
        showToast('Removed from saved jobs', 'info')
      }
    } catch (err) {
      console.error('Error removing saved job:', err)
      showToast('Failed to update saved job', 'error')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Saved Jobs
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Roles you bookmarked for quick access
            </p>
          </div>
          <Link
            to="/jobs"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-indigo-700"
          >
            Browse Jobs
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <JobCardSkeleton key={n} />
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
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-lg font-bold text-slate-800">
              No saved jobs yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Click the bookmark icon on any job card to save it here.
            </p>
            <Link
              to="/jobs"
              className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Find Jobs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                isSaved
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default SavedJobs
