// Store all job data in one place
// This data can later be replaced with data from an API

const jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TCS",
    location: "Indore",
    experience: "0-2 Years",
    type: "Full Time",
    salary: "₹4 - 6 LPA",
    description:
      "We are looking for a Frontend Developer with knowledge of React.js, JavaScript, HTML and CSS.",
    skills: ["HTML", "CSS", "JavaScript", "React.js"]
  },

  {
    id: 2,
    title: "React Developer",
    company: "Infosys",
    location: "Bangalore",
    experience: "1-3 Years",
    type: "Full Time",
    salary: "₹5 - 8 LPA",
    description:
      "We are looking for a React Developer who can build responsive and user-friendly web applications.",
    skills: ["JavaScript", "React.js", "HTML", "CSS"]
  },

  {
    id: 3,
    title: "Java Developer",
    company: "Persistent",
    location: "Pune",
    experience: "0-2 Years",
    type: "Full Time",
    salary: "₹4 - 7 LPA",
    description:
      "We are looking for a Java Developer with knowledge of Java, OOPs and database concepts.",
    skills: ["Java", "OOPs", "SQL", "Spring Boot"]
  }
]

// Export the jobs array so other files can use it
export default jobs