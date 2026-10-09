import React from 'react'
// Import Link for navigation
import { Link } from 'react-router-dom'

const JobCard = ({job}) => {
  return (
    <div  className='bg-white p-6  rounded-lg shadow'>
       {/* Display the job title */}
      <p className='text-xl font-bold text'> 
        {job.title}
      </p>

       {/* Display the company name*/}
       <p className='text-gray-600 mt-2'>
         Company:{job.company}
       </p>
      
       {/* Display the job location */}
          <p className='text-gray-600'>
            Location:{job.location}
          </p>
        
         {/* Display the required experience */}
         <p className='text-gray-600'>
          Experience:{job.experience}
         </p>

         {/* Display the job type */}
           <p className="text-gray-600">
              Job Type: {job.type}
              </p>

          {/* Display the salary */}
          <p className='text-gray-600'>
            Salary:{job.salary}
          </p>

         {/* Navigate to the selected job details page */}
           <Link
            to={`/jobs/${job.id}`}
            className="inline-block mt-5 bg-blue-400 text-white px-4 py-2 rounded hover:bg-blue-700"
           >
           View Details
          </Link>

      </div>
  )
}

export default JobCard