import { Routes, Route, Navigate } from 'react-router-dom'

import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'

import DepartmentHead from './pages/admin/DepartmentHead.jsx'
import HallOfficer from './pages/admin/HallOfficer.jsx'
import LibraryOfficer from './pages/admin/LibraryOfficer.jsx'

export default function App() {
  return (
    <Routes>

      {/* Landing */}
      <Route
        path="/"
        element={<LandingPage />}
      />

      {/* Login */}
      <Route
        path="/login"
        element={<LoginPage />}
      />

      {/* Department Head */}
      <Route
        path="/admin/department"
        element={<DepartmentHead />}
      />

      {/* Hall Officer */}
      <Route
        path="/admin/hall"
        element={<HallOfficer />}
      />

      {/* Library Officer */}
      <Route
        path="/admin/library"
        element={<LibraryOfficer />}
      />

      {/* Unknown route */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  )
}