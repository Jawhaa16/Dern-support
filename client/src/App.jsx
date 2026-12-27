import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import {
  Login, Register, CustomerDashboard, SupportRequest, RepairTracking,
  KnowledgeBase, TechnicianDashboard, Inventory, ManagerDashboard,
} from './pages/Pages'
import './styles/global.css'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="app-loading">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    const dashboard = user.role === 'technician' ? '/technician/dashboard' : user.role === 'inventory' ? '/inventory' : user.role === 'manager' ? '/manager/dashboard' : '/customer/dashboard'
    return <Navigate to={dashboard} replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/customer/dashboard" element={<ProtectedRoute roles={['individual','business']}><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/customer/request" element={<ProtectedRoute roles={['individual','business']}><SupportRequest /></ProtectedRoute>} />
        <Route path="/customer/repairs" element={<ProtectedRoute roles={['individual','business']}><RepairTracking /></ProtectedRoute>} />
        <Route path="/knowledge-base" element={<ProtectedRoute roles={['individual','business','technician','inventory','manager']}><KnowledgeBase /></ProtectedRoute>} />
        <Route path="/technician/dashboard" element={<ProtectedRoute roles={['technician','manager']}><TechnicianDashboard /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute roles={['inventory','manager']}><Inventory /></ProtectedRoute>} />
        <Route path="/manager/dashboard" element={<ProtectedRoute roles={['manager']}><ManagerDashboard /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
