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
import StaffDashboard from './pages/staff/StaffDashboard.jsx'
import ProtectedStaffRoute from './components/staff/ProtectedStaffRoute.jsx'
import CertificateQueue from './pages/staff/CertificateQueue.jsx'
import CertificateReview from './pages/staff/CertificateReview.jsx'
import TranscriptVerification from './pages/staff/TranscriptVerification.jsx'
import TranscriptVerificationReview from './pages/staff/TranscriptVerificationReview.jsx'
import GradeSheetRequests from './pages/staff/GradeSheetRequests.jsx'
import GradeSheetReview from './pages/staff/GradeSheetReview.jsx'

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

      {/* Staff Portal */}
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedStaffRoute>
            <StaffDashboard />
          </ProtectedStaffRoute>
        }
      />

      <Route
        path="/staff/certificates"
        element={
          <ProtectedStaffRoute allowedRoles={['officer']}>
            <CertificateQueue />
          </ProtectedStaffRoute>
        }
      />

      <Route
        path="/staff/certificates/:requestId"
        element={
          <ProtectedStaffRoute allowedRoles={['officer']}>
            <CertificateReview />
          </ProtectedStaffRoute>
        }
      />

      <Route
        path="/staff/transcripts/verification"
        element={
          <ProtectedStaffRoute allowedRoles={['authority']}>
            <TranscriptVerification />
          </ProtectedStaffRoute>
        }
      />

      <Route
        path="/staff/transcripts/verification/:requestId"
        element={
          <ProtectedStaffRoute allowedRoles={['authority']}>
            <TranscriptVerificationReview />
          </ProtectedStaffRoute>
        }
      />

      <Route
        path="/staff/grade-sheets"
        element={
          <ProtectedStaffRoute allowedRoles={['registrar']}>
            <GradeSheetRequests />
          </ProtectedStaffRoute>
        }
      />

      <Route
        path="/staff/grade-sheets/:requestId"
        element={
          <ProtectedStaffRoute allowedRoles={['registrar']}>
            <GradeSheetReview />
          </ProtectedStaffRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
