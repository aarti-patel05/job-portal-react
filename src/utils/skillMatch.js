export const computeSkillMatch = (jobSkills = [], userSkillsText = '') => {
  const required = Array.isArray(jobSkills)
    ? jobSkills.map((s) => s.trim()).filter(Boolean)
    : []

  const userSkills = String(userSkillsText || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  if (required.length === 0 || userSkills.length === 0) {
    return null
  }

  const matchedSkills = required.filter((reqSkill) => {
    const normalized = reqSkill.toLowerCase()
    return userSkills.some(
      (u) => u === normalized || u.includes(normalized) || normalized.includes(u)
    )
  })

  return {
    matched: matchedSkills.length,
    total: required.length,
    percent: Math.round((matchedSkills.length / required.length) * 100),
    matchedSet: new Set(matchedSkills.map((s) => s.toLowerCase()))
  }
}
