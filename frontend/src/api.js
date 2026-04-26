import axios from 'axios'

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://landdna-backend.onrender.com'
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const searchLand = (village, survey_no) =>
  API.get('/land/search', { params: { village, survey_no } })

export const getDistricts = () =>
  API.get('/land/districts')

export const getVillagesByDistrict = (district) =>
  API.get('/land/villages-by-district', { params: { district } })

export const registerUser = (data) =>
  API.post('/auth/register', data)

export const loginUser = (data) =>
  API.post('/auth/login', data)

export const saveHistory = (data) =>
  API.post('/history/save', null, { params: data })

export const getHistory = (email) =>
  API.get('/history/user', { params: { email } })

// PDF report download — returns blob
export const downloadReport = (village, survey_no) =>
  API.get('/land/report', {
    params: { village, survey_no },
    responseType: 'blob'
  })

export default API
