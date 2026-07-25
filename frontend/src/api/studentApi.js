import axiosClient from './axiosClient'

export const studentApi = {
  getAll: () => axiosClient.get('/students'),
  getById: (id) => axiosClient.get(`/students/${id}`),
  create: (student) => axiosClient.post('/students', student),
  update: (id, student) => axiosClient.put(`/students/${id}`, student),
  remove: (id) => axiosClient.delete(`/students/${id}`),
}
