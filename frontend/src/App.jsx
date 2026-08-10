import { Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import StudentDashboard from './pages/student/StudentDashboard.jsx'
import MyRequests from './pages/student/MyRequests.jsx'
import ApplyDocument from './pages/student/ApplyDocument.jsx'
import Notices from './pages/student/Notices.jsx'
import Profile from './pages/student/Profile.jsx'
import RequestDetails from './pages/student/RequestDetails.jsx'
import ProtectedStudentRoute from './components/student/ProtectedStudentRoute.jsx'

function StudentRoute({ children }) {
  return (
    <ProtectedStudentRoute>
      {children}
    </ProtectedStudentRoute>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/student/dashboard"
        element={
          <StudentRoute>
            <StudentDashboard />
          </StudentRoute>
        }
      />

      <Route
        path="/student/requests"
        element={
          <StudentRoute>
            <MyRequests />
          </StudentRoute>
        }
      />


      <Route
        path="/student/requests/:requestId"
        element={
          <StudentRoute>
            <RequestDetails />
          </StudentRoute>
        }
      />

      <Route
        path="/student/apply"
        element={
          <StudentRoute>
            <ApplyDocument />
          </StudentRoute>
        }
      />

      <Route
        path="/student/notices"
        element={
          <StudentRoute>
            <Notices />
          </StudentRoute>
        }
      />

      <Route
        path="/student/profile"
        element={
          <StudentRoute>
            <Profile />
          </StudentRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
