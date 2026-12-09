import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import JobCard from '../components/JobCard'
import JobCardSkeleton from '../components/JobCardSkeleton'
import api from '../services/api'

const POPULAR_TAGS = [
  { label: 'Indore', type: 'location' },
  { label: 'Bangalore', type: 'location' },
  { label: 'Pune', type: 'location' },
  { label: 'Remote', type: 'location' },
  { label: 'React.js', type: 'search' },
  { label: 'Java', type: 'search' },
  { label: 'Node.js', type: 'search' }
]

const CATEGORIES = [
  { name: 'Frontend & React', query: 'React', count: 'UI & Web Roles' },
  { name: 'Backend & APIs', query: 'Node.js', count: 'Node, Java & SQL' },
  { name: 'Full Stack', query: 'Full Stack', count: 'End-to-End Devs' },
  { name: 'Internships', query: 'Intern', count: 'Freshers & Students' }
]

const Home = () => {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let ignore = false

    api
      .get('/jobs')
      .then((response) => {
        if (!ignore) {
          setJobs(Array.isArray(response.data) ? response.data : [])
        }
      })
      .catch((error) => {
        console.error('Error loading featured jobs:', error)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  const featuredJobs = jobs.slice(0, 3)

  const handleHeroSearch = (event) => {
    event.preventDefault()
    const trimmed = query.trim()
    navigate(trimmed ? `/jobs?search=${encodeURIComponent(trimmed)}` : '/jobs')
  }

  const handleTagClick = (tag) => {
    if (tag.type === 'location') {
      navigate(`/jobs?location=${encodeURIComponent(tag.label)}`)
    } else {
      navigate(`/jobs?search=${encodeURIComponent(tag.label)}`)
    }
  }

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-900 px-6 py-20 text-white sm:py-24">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl" />

        <div className="relative mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/20 px-4 py-1.5 text-xs font-semibold tracking-wide text-indigo-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {jobs.length > 0
              ? `${jobs.length} ACTIVE OPPORTUNITIES LIVE`
              : 'CAREER PLATFORM FOR TECH TALENT'}
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Find Your{' '}
            <span className="bg-gradient-to-r from-sky-300 to-indigo-300 bg-clip-text text-transparent">
              Dream Job
            </span>{' '}
            Faster
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Discover curated roles from top companies, save openings you love, and track every application in one unified dashboard.
          </p>

          <form
            onSubmit={handleHeroSearch}
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-3 rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md sm:flex-row"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, company, city, or skill (e.g. React, Pune)..."
              className="flex-1 rounded-xl bg-white px-4 py-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:from-blue-600 hover:to-indigo-600"
            >
              Search Jobs
            </button>
          </form>

          {/* Quick filter tags */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-300">Trending:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={`${tag.type}-${tag.label}`}
                type="button"
                onClick={() => handleTagClick(tag)}
                className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1 font-medium text-slate-100 transition hover:bg-white hover:text-slate-900"
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Explore by Track
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump straight into roles tailored to your skillset
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() =>
                navigate(`/jobs?search=${encodeURIComponent(cat.query)}`)
              }
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <p className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                {cat.name}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {cat.count}
              </p>
              <span className="mt-4 inline-block text-xs font-semibold text-indigo-600">
                Explore roles →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Latest Openings
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Recently posted roles from hiring teams
            </p>
          </div>
          <Link
            to="/jobs"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600"
          >
            View All Jobs →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <JobCardSkeleton key={n} />
            ))}
          </div>
        ) : featuredJobs.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-slate-600">
              Browse open roles or sign in to publish a new job opening.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                to="/jobs"
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Browse Jobs
              </Link>
              <Link
                to="/post-job"
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Post a Job
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Employer CTA Banner */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-indigo-600 to-blue-600 p-8 text-white shadow-lg sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              Hiring for your engineering or product team?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-indigo-100 sm:text-base">
              Publish a job opening in under a minute and manage incoming applicants directly from your dashboard.
            </p>
          </div>
          <Link
            to="/post-job"
            className="shrink-0 rounded-xl bg-white px-6 py-3 text-sm font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
          >
            Post a Job Now
          </Link>
        </div>
      </section>
    </div>
  )
}

export default Home
