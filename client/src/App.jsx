import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  Login, Register, CustomerDashboard, SupportRequest, RepairTracking,
  KnowledgeBase, TechnicianDashboard, Inventory, ManagerDashboard,
} from './pages/Pages'
import './styles/global.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/customer/dashboard" element={<CustomerDashboard />} />
        <Route path="/customer/request" element={<SupportRequest />} />
        <Route path="/customer/repairs" element={<RepairTracking />} />
        <Route path="/knowledge-base" element={<KnowledgeBase />} />
        <Route path="/technician/dashboard" element={<TechnicianDashboard />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/manager/dashboard" element={<ManagerDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
