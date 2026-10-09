import { Link } from 'react-router-dom'

const Navbar = () => {

  return (
    <nav className="bg-blue-300 text-white px-6 py-4 flex items-center justify-between">

      {/* Display the website name */}
      <h2 className="text-2xl font-bold">
        Job Portal
      </h2>

      {/* Display navigation links */}
      <div className="flex gap-6">

        {/* Navigate to the Home page */}
        <Link to="/">
          Home
        </Link>

        {/* Navigate to the Jobs page */}
        <Link to="/jobs">
          Jobs
        </Link>

        {/* Navigate to the Login page */}
        <Link to="/login">
          Login
        </Link>

      </div>

    </nav>
  )
}

export default Navbar