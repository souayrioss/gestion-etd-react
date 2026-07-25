import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import AddStudentPage from './pages/AddStudentPage'
import DashboardPage from './pages/DashboardPage'
import EditStudentPage from './pages/EditStudentPage'
import GradesPage from './pages/GradesPage'
import NotFoundPage from './pages/NotFoundPage'
import StudentDetailsPage from './pages/StudentDetailsPage'
import StudentsPage from './pages/StudentsPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/students" element={<StudentsPage />} />
        <Route path="/students/add" element={<AddStudentPage />} />
        <Route path="/students/:id" element={<StudentDetailsPage />} />
        <Route path="/students/:id/edit" element={<EditStudentPage />} />
        <Route path="/grades" element={<GradesPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
