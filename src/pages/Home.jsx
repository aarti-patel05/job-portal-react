const Home = () => {

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Hero section */}
      <section className="text-center py-20 px-6">

        {/* Main heading */}
        <h1 className="text-5xl font-bold text-gray-800">
          Find Your Dream Job
        </h1>

        {/* Short description */}
        <p className="text-gray-600 text-lg mt-4">
          Search and apply for jobs that match your skills.
        </p>

        {/* Search jobs button */}
        <button className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">
          Search Jobs
        </button>

      </section>

    </div>
  )
}

export default Home