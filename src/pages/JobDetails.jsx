// Import useParams to get the job ID from the URL
import { useParams } from 'react-router-dom'

// Import the job data from the central data file
import jobs from '../data/jobs'

const JobDetails = () => {

  // Get the dynamic job ID from the URL
  const { id } = useParams()

  // Find the job that matches the ID from the URL
  const job = jobs.find((job) => job.id === Number(id))

  return (
    <div className="min-h-screen bg-gray-100 px-6 py-10">

      {/* Check if the job exists */}
      {job ? (

        <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow">

          {/* Display the job title */}
          <h1 className="text-3xl font-bold text-gray-800">
            {job.title}
          </h1>

          {/* Display the company name */}
          <p className="mt-4 text-gray-600">
            Company: {job.company}
          </p>

          {/* Display the job location */}
          <p className="mt-2 text-gray-600">
            Location: {job.location}
          </p>

          {/* Display the required experience */}
          <p className="mt-2 text-gray-600">
            Experience: {job.experience}
          </p>

          {/* Display the job type */}
          <p className="mt-2 text-gray-600">
            Job Type: {job.type}
          </p>

          {/* Display the salary */}
          <p className="mt-2 text-gray-600">
            Salary: {job.salary}
          </p>

          {/* Display the job description heading */}
          <h2 className="text-xl font-bold text-gray-800 mt-8">
            Job Description
          </h2>

          {/* Display the job description */}
          <p className="mt-3 text-gray-600 leading-7">
            {job.description}
          </p>

          {/* Display the required skills */}
          <h2 className="text-xl font-bold text-gray-800 mt-8">
            Required Skills
          </h2>

          {/* Display each skill */}
          <div className="flex flex-wrap gap-2 mt-3">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full"
              >
                {skill}
              </span>
            ))}
          </div>

          {/* Apply button */}
          <button className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
            Apply Now
          </button>

        </div>

      ) : (

        // Display this message when the requested job does not exist
        <h1 className="text-2xl font-bold text-red-600">
          Job not found
        </h1>

      )}

    </div>
  )
}

export default JobDetails