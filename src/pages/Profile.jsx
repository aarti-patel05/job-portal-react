import { useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../services/api'
import { resolveFileUrl } from '../utils/fileUrl'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const Profile = () => {
  const { user, updateUser } = useAuth()
  const { showToast } = useToast()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState({
    name: user?.name || '',
    headline: user?.headline || '',
    phone: user?.phone || '',
    city: user?.city || '',
    collegeName: user?.college_name || '',
    degree: user?.degree || '',
    graduationYear: user?.graduation_year || '',
    experienceYears: user?.experience_years || 'Fresher',
    skills: user?.skills || '',
    linkedinUrl: user?.linkedin_url || '',
    bio: user?.bio || ''
  })

  const [resumeFile, setResumeFile] = useState(null)
  const [removeDefaultResume, setRemoveDefaultResume] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf')

    if (!isPdf) {
      showToast('Only PDF files (.pdf) are allowed', 'error')
      event.target.value = ''
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      showToast('Resume PDF must be 5 MB or smaller', 'error')
      event.target.value = ''
      return
    }

    setResumeFile(file)
    setRemoveDefaultResume(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)

    try {
      const formData = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value)
      })
      if (resumeFile) {
        formData.append('resume', resumeFile)
      }
      if (removeDefaultResume) {
        formData.append('removeDefaultResume', 'true')
      }

      const res = await api.put('/auth/profile', formData)
      updateUser(res.data.user)
      setResumeFile(null)
      setRemoveDefaultResume(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
      showToast('Profile & default resume saved! Applications will auto-fill.', 'success')
    } catch (err) {
      showToast(
        err.response?.data?.message || 'Failed to update profile.',
        'error'
      )
    } finally {
      setSaving(false)
    }
  }

  const savedSkills = (form.skills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const hasSavedResume =
    Boolean(user?.default_resume_url) && !removeDefaultResume && !resumeFile

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Profile Header Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-2xl font-extrabold text-white shadow-sm">
                {(user?.name?.trim()?.[0] || 'U').toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {user?.name || 'Your Profile'}
                </h1>
                <p className="text-sm text-slate-600">
                  {user?.headline || user?.email}
                </p>
                <span className="mt-1.5 inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-indigo-700">
                  {user?.role || 'seeker'} account
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
              Saving your profile auto-fills job applications &amp; unlocks skill-match scores.
            </div>
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-xs"
        >
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Basic Information
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Headline
                </label>
                <input
                  type="text"
                  name="headline"
                  value={form.headline}
                  onChange={handleChange}
                  placeholder="e.g. Final Year B.Tech CSE | React & Node.js Developer"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Current City
                </label>
                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="e.g. Indore, Bangalore"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-base font-bold text-slate-900">
              College, Education &amp; Skills
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  College / University
                </label>
                <input
                  type="text"
                  name="collegeName"
                  value={form.collegeName}
                  onChange={handleChange}
                  placeholder="e.g. SGSITS Indore"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Degree &amp; Branch
                </label>
                <input
                  type="text"
                  name="degree"
                  value={form.degree}
                  onChange={handleChange}
                  placeholder="e.g. B.Tech CSE"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Passing Year
                  </label>
                  <input
                    type="text"
                    name="graduationYear"
                    value={form.graduationYear}
                    onChange={handleChange}
                    placeholder="2025"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Experience
                  </label>
                  <select
                    name="experienceYears"
                    value={form.experienceYears}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="0-1 Years">0-1 Years</option>
                    <option value="1-3 Years">1-3 Years</option>
                    <option value="3-5 Years">3-5 Years</option>
                    <option value="5+ Years">5+ Years</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Skills (comma-separated — used for job match badges!)
                </label>
                <input
                  type="text"
                  name="skills"
                  value={form.skills}
                  onChange={handleChange}
                  placeholder="e.g. React.js, JavaScript, Node.js, MySQL, Tailwind CSS"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
                {savedSkills.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {savedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  LinkedIn / GitHub / Portfolio URL
                </label>
                <input
                  type="url"
                  name="linkedinUrl"
                  value={form.linkedinUrl}
                  onChange={handleChange}
                  placeholder="https://linkedin.com/in/..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Short Bio
                </label>
                <textarea
                  name="bio"
                  rows={3}
                  value={form.bio}
                  onChange={handleChange}
                  placeholder="Tell recruiters briefly about your projects and strengths..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Default Resume PDF */}
          <div className="border-t border-slate-100 pt-6">
            <h2 className="text-base font-bold text-slate-900">
              Default Resume (PDF)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Upload once and reuse with 1 click whenever you apply for jobs.
            </p>

            <div className="mt-4 space-y-3">
              {hasSavedResume && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-emerald-600 px-2 py-1 text-xs font-bold text-white">
                      PDF
                    </span>
                    <div>
                      <a
                        href={resolveFileUrl(user.default_resume_url)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-emerald-900 hover:underline"
                      >
                        {user.default_resume_filename || 'Saved Resume.pdf'} ↗
                      </a>
                      <p className="text-xs text-emerald-700">
                        Active default resume
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRemoveDefaultResume(true)}
                    className="rounded-lg border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              )}

              {resumeFile && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3">
                  <span className="text-sm font-semibold text-indigo-900">
                    New file ready: {resumeFile.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setResumeFile(null)
                      if (fileInputRef.current) fileInputRef.current.value = ''
                    }}
                    className="text-xs font-semibold text-rose-600 hover:underline"
                  >
                    Cancel
                  </button>
                </div>
              )}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                <span>
                  {hasSavedResume ? 'Replace Resume PDF' : 'Upload Resume PDF'}
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Profile
