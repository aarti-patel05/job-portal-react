const formatJob = (job) => ({
  ...job,
  skills: Array.isArray(job.skills)
    ? job.skills
    : job.skills
      ? job.skills
          .split(',')
          .map((skill) => skill.trim())
          .filter(Boolean)
      : []
})

module.exports = { formatJob }
