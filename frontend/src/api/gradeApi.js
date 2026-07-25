import axiosClient from './axiosClient'

export const gradeApi = {
  getAll: () => axiosClient.get('/grades'),
  getByStudent: (studentId) =>
    axiosClient.get(`/grades/student/${studentId}`),
  create: (grade) => axiosClient.post('/grades', grade),
  update: (id, grade) => axiosClient.put(`/grades/${id}`, grade),
  remove: (id) => axiosClient.delete(`/grades/${id}`),
}
