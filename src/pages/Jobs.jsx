// Import the reusable JobCard component
import JobCard from '../components/JobCard'

// Import the reusable SearchBar component
import SearchBar from '../components/SearchBar'

// Import useEffect and useState
import { useEffect, useState } from 'react'

// Import the Axios API instance
import api from '../services/api'

const Jobs = () => {

  // Store the text entered by the user
  const [searchText, setSearchText] = useState('')

  // Store the selected location
  const [location, setLocation] = useState('All')

  // Store the selected job type
  const [jobType, setJobType] = useState('All')

  // Store the selected experience
  const [experience, setExperience] = useState('All')

  // Store the jobs received from the API
  const [apiJobs, setApiJobs] = useState([])

  // Store the API loading status
  const [loading, setLoading] = useState(true)

  // Store the API error message
  const [error, setError] = useState('')

  // Fetch jobs from the API when the page loads
  useEffect(() => {

    const fetchJobs = async () => {

      try {

        // Send a GET request to the API
        const response = await api.get('/posts')

        // Convert API data into the format required by JobCard
        const formattedJobs = response.data.map((job) => {

          return {
            id: job.id,
            title: job.title,
            company: 'Demo Company',
            location: 'Indore',
            experience: '0-2 Years',
            type: 'Full Time',
            salary: '₹4 - 6 LPA',
            description: job.body,
            skills: ['HTML', 'CSS', 'JavaScript', 'React.js']
          }

        })

        // Store the formatted API jobs
        setApiJobs(formattedJobs)

        // Stop the loading state
        setLoading(false)

      } catch (error) {

        // Store the error message
        setError('Failed to load jobs')

        // Print the actual error in the console
        console.log(error)

        // Stop the loading state
        setLoading(false)

      }

    }

    // Call the fetchJobs function
    fetchJobs()

  }, [])

  // Receive the search value from SearchBar
  const handleSearch = (value) => {
    setSearchText(value)
  }

  // Filter API jobs according to all selected conditions
  const filteredJobs = apiJobs.filter((job) => {

    // Check if the job matches the search text
    const matchesSearch =
      job.title.toLowerCase().includes(searchText.toLowerCase()) ||
      job.company.toLowerCase().includes(searchText.toLowerCase()) ||
      job.location.toLowerCase().includes(searchText.toLowerCase()) ||
      job.skills.some((skill) =>
        skill.toLowerCase().includes(searchText.toLowerCase())
      )

    // Check if the job matches the selected location
    const matchesLocation =
      location === 'All' || job.location === location

    // Check if the job matches the selected job type
    const matchesJobType =
      jobType === 'All' || job.type === jobType

    // Check if the job matches the selected experience
    const matchesExperience =
      experience === 'All' || job.experience === experience

    // Show the job only when all conditions match
    return (
      matchesSearch &&
      matchesLocation &&
      matchesJobType &&
      matchesExperience
    )

  })

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-10">

      {/* Display the page heading */}
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        Available Jobs
      </h1>

      {/* Display the search bar */}
      <SearchBar onSearch={handleSearch} />

      {/* Location filter */}
      <select
        value={location}
        onChange={(event) => setLocation(event.target.value)}
        className="border px-4 py-2 rounded mb-6"
      >
        <option value="All">All Locations</option>
        <option value="Indore">Indore</option>
        <option value="Bangalore">Bangalore</option>
        <option value="Pune">Pune</option>
      </select>

      {/* Job type filter */}
      <select
        value={jobType}
        onChange={(event) => setJobType(event.target.value)}
        className="border px-4 py-2 rounded mb-6 ml-4"
      >
        <option value="All">All Job Types</option>
        <option value="Full Time">Full Time</option>
        <option value="Part Time">Part Time</option>
        <option value="Internship">Internship</option>
      </select>

      {/* Experience filter */}
      <select
        value={experience}
        onChange={(event) => setExperience(event.target.value)}
        className="border px-4 py-2 rounded mb-6 ml-4"
      >
        <option value="All">All Experience</option>
        <option value="0-2 Years">0-2 Years</option>
        <option value="1-3 Years">1-3 Years</option>
        <option value="3-5 Years">3-5 Years</option>
      </select>

      {/* Reset all search and filter values */}
      <button
        onClick={() => {
          setSearchText('')
          setLocation('All')
          setJobType('All')
          setExperience('All')
        }}
        className="bg-gray-700 text-white px-4 py-2 rounded ml-4"
      >
        Clear Filters
      </button>

      {/* Display jobs according to loading and error state */}
      {loading ? (

        <p className="text-lg text-gray-600 mt-8">
          Loading jobs...
        </p>

      ) : error ? (

        <p className="text-lg text-red-600 mt-8">
          {error}
        </p>

      ) : (

        <>

          {/* Display the API jobs heading */}
          <h2 className="text-2xl font-bold mt-10 mb-6">
            Available Jobs
          </h2>

          {/* Display filtered API jobs */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {filteredJobs.length > 0 ? (

              filteredJobs.map((job) => {

                return (
                  <JobCard
                    key={job.id}
                    job={job}
                  />
                )

              })

            ) : (

              <p className="text-gray-600 text-lg">
                No jobs found.
              </p>

            )}

          </div>

        </>

      )}

    </div>
  )
}

export default Jobs