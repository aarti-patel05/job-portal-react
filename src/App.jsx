import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Navbar from './components/Navbar'
import Home from './pages/Home'
import Jobs from './pages/Jobs'
import Login from './pages/Login'
import JobDetails from './pages/JobDetails'

function App() {

  return (
    <BrowserRouter>

      {/* Navbar will be visible on every page */}
      <Navbar />

      {/* Define all application routes */}
      <Routes>

        {/* Home page */}
        <Route path="/" element={<Home />} />

        {/* Jobs page */}
        <Route path="/jobs" element={<Jobs />} />

        {/* Login page */}
        <Route path="/login" element={<Login />} />

        {/* Dynamic job details page */}
        <Route path="/jobs/:id" element={<JobDetails />} />

      </Routes>

    </BrowserRouter>
  )
}

export default App