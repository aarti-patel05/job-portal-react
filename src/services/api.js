// Import axios to make API requests
import axios from 'axios'

// Create a reusable Axios instance
const api = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com'
})

// Export the Axios instance
export default api