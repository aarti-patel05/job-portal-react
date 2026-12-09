import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import JobCard from '../components/JobCard'
import JobCardSkeleton from '../components/JobCardSkeleton'
import SearchBar from '../components/SearchBar'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'

const DEFAULT_LOCATIONS = ['Indore', 'Bangalore', 'Pune', 'Hyderabad', 'Remote']
const DEFAULT_TYPES = ['Full Time', 'Part Time', 'Internship']
const DEFAULT_EXPERIENCES = ['0-2 Years', '1-3 Years', '3-5 Years']
const JOBS_PER_PAGE = 6

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { isAuthenticated } = useAuth()
  const { showToast } = useToast()

  const [searchText, setSearchText] = useState(
    () => searchParams.get('search') || ''
  )
  const [location, setLocation] = useState(
    () => searchParams.get('location') || 'All'
  )
  const [jobType, setJobType] = useState('All')
  const [experience, setExperience] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)

  const [apiJobs, setApiJobs] = useState([])
  const [savedJobIds, setSavedJobIds] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadJobs = useCallback(async () => {
    const response = await api.get('/jobs')
    return Array.isArray(response.data) ? response.data : []
  }, [])

  useEffect(() => {
    let ignore = false

    loadJobs()
      .then((data) => {
        if (!ignore) {
          setApiJobs(data)
          setError('')
        }
      })
      .catch((err) => {
        console.error('Error fetching jobs:', err)
        if (!ignore) {
          setError(
            'Failed to load jobs. Please check that the backend server is running.'
          )
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [loadJobs])

  const handleRetry = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await loadJobs()
      setApiJobs(data)
    } catch (err) {
      console.error('Error fetching jobs:', err)
      setError(
        'Failed to load jobs. Please check that the backend server is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!isAuthenticated) return

    let ignore = false
    api
      .get('/saved-jobs')
      .then((res) => {
        if (!ignore) {
          setSavedJobIds(new Set((res.data || []).map((job) => job.id)))
        }
      })
      .catch((err) => {
        console.error('Error fetching saved jobs:', err)
      })

    return () => {
      ignore = true
    }
  }, [isAuthenticated])

  const activeSavedJobIds = useMemo(
    () => (isAuthenticated ? savedJobIds : new Set()),
    [isAuthenticated, savedJobIds]
  )

  const locationOptions = useMemo(() => {
    const merged = new Set([
      ...DEFAULT_LOCATIONS,
      ...apiJobs.map((j) => j.location).filter(Boolean)
    ])
    return Array.from(merged)
  }, [apiJobs])

  const typeOptions = useMemo(() => {
    const merged = new Set([
      ...DEFAULT_TYPES,
      ...apiJobs.map((j) => j.type).filter(Boolean)
    ])
    return Array.from(merged)
  }, [apiJobs])

  const experienceOptions = useMemo(() => {
    const merged = new Set([
      ...DEFAULT_EXPERIENCES,
      ...apiJobs.map((j) => j.experience).filter(Boolean)
    ])
    return Array.from(merged)
  }, [apiJobs])

  const handleToggleSave = async (jobId) => {
    try {
      const res = await api.post(`/saved-jobs/${jobId}`)
      setSavedJobIds((prev) => {
        const next = new Set(prev)
        if (res.data.saved) {
          next.add(jobId)
        } else {
          next.delete(jobId)
        }
        return next
      })
      showToast(
        res.data.saved ? 'Job saved to your bookmarks' : 'Removed from saved jobs',
        'success'
      )
    } catch (err) {
      console.error('Error toggling saved job:', err)
      showToast('Failed to update saved job', 'error')
    }
  }

  const filteredJobs = useMemo(() => {
    const searchValue = searchText.trim().toLowerCase()

    const matching = apiJobs.filter((job) => {
      const title = (job.title || '').toLowerCase()
      const company = (job.company || '').toLowerCase()
      const jobLocation = (job.location || '').toLowerCase()
      const skills = Array.isArray(job.skills) ? job.skills : []

      const matchesSearch =
        !searchValue ||
        title.includes(searchValue) ||
        company.includes(searchValue) ||
        jobLocation.includes(searchValue) ||
        skills.some((skill) => skill.toLowerCase().includes(searchValue))

      const matchesLocation = location === 'All' || job.location === location
      const matchesJobType = jobType === 'All' || job.type === jobType
      const matchesExperience =
        experience === 'All' || job.experience === experience

      return (
        matchesSearch &&
        matchesLocation &&
        matchesJobType &&
        matchesExperience
      )
    })

    if (sortBy === 'title') {
      return [...matching].sort((a, b) =>
        (a.title || '').localeCompare(b.title || '')
      )
    }

    return [...matching].sort((a, b) => (b.id || 0) - (a.id || 0))
  }, [apiJobs, searchText, location, jobType, experience, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedJobs = useMemo(() => {
    const start = (safePage - 1) * JOBS_PER_PAGE
    return filteredJobs.slice(start, start + JOBS_PER_PAGE)
  }, [filteredJobs, safePage])

  const clearFilters = () => {
    setSearchText('')
    setLocation('All')
    setJobType('All')
    setExperience('All')
    setSortBy('newest')
    setCurrentPage(1)
    setSearchParams({})
  }

  const activeChips = [
    searchText.trim() && {
      key: 'search',
      label: `Search: "${searchText.trim()}"`,
      clear: () => {
        setSearchText('')
        setCurrentPage(1)
      }
    },
    location !== 'All' && {
      key: 'location',
      label: `Location: ${location}`,
      clear: () => {
        setLocation('All')
        setCurrentPage(1)
      }
    },
    jobType !== 'All' && {
      key: 'type',
      label: `Type: ${jobType}`,
      clear: () => {
        setJobType('All')
        setCurrentPage(1)
      }
    },
    experience !== 'All' && {
      key: 'exp',
      label: `Experience: ${experience}`,
      clear: () => {
        setExperience('All')
        setCurrentPage(1)
      }
    }
  ].filter(Boolean)

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Available Jobs
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Filter by role, city, experience level, and tech stack
            </p>
          </div>

          {isAuthenticated && (
            <Link
              to="/post-job"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700"
            >
              + Post a Job
            </Link>
          )}
        </div>

        <SearchBar
          value={searchText}
          onSearch={(val) => {
            setSearchText(val)
            setCurrentPage(1)
          }}
        />

        {/* Filter bar */}
        <div className="mt-5 mb-4 flex flex-wrap items-center gap-3">
          <select
            value={location}
            onChange={(event) => {
              setLocation(event.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter by location"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-indigo-500"
          >
            <option value="All">All Locations</option>
            {locationOptions.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={jobType}
            onChange={(event) => {
              setJobType(event.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter by job type"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-indigo-500"
          >
            <option value="All">All Job Types</option>
            {typeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={experience}
            onChange={(event) => {
              setExperience(event.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter by experience"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-indigo-500"
          >
            <option value="All">All Experience</option>
            {experienceOptions.map((exp) => (
              <option key={exp} value={exp}>
                {exp}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(event) => {
              setSortBy(event.target.value)
              setCurrentPage(1)
            }}
            aria-label="Sort jobs"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 shadow-xs outline-none focus:border-indigo-500"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="title">Sort: Title (A–Z)</option>
          </select>

          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Removable active filter chips */}
        {activeChips.length > 0 && (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
              >
                <span>{chip.label}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}

        {!loading && !error && (
          <p className="mb-5 text-sm font-medium text-slate-600">
            Showing <span className="font-bold text-slate-900">{filteredJobs.length}</span>{' '}
            {filteredJobs.length === 1 ? 'job' : 'jobs'}
          </p>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <JobCardSkeleton key={n} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
            <p className="font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="mt-4 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        ) : filteredJobs.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginatedJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  isSaved={activeSavedJobIds.has(job.id)}
                  onToggleSave={isAuthenticated ? handleToggleSave : undefined}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`h-9 w-9 rounded-xl text-sm font-semibold transition ${
                        page === safePage
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-lg font-bold text-slate-800">
              No matching jobs found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search keywords or clearing active filters.
            </p>
            {activeChips.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Jobs
