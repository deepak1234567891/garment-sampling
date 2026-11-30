// Garment Sampling Management System - Production Deployment
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './routes/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import SamplingIndent from './pages/SamplingIndent'
import SamplingRecords from './pages/SamplingRecords'
import SamplingIndentList from './pages/SamplingIndentList'
import SamplingIndentForm from './pages/SamplingIndentForm'
import SamplingRecordNewList from './pages/SamplingRecordNewList'
import SamplingRecordNewForm from './pages/SamplingRecordNewForm'
import Merchants from './pages/Merchants'
import Buyers from './pages/Buyers'
import MainLayout from './layouts/MainLayout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="sampling-indent" element={<SamplingIndent />} />
          <Route path="sampling-records" element={<SamplingRecords />} />
          <Route path="sampling-indents" element={<SamplingIndentList />} />
          <Route path="sampling-indents/new" element={<SamplingIndentForm />} />
          <Route path="sampling-indents/:id" element={<SamplingIndentForm />} />
          <Route path="sampling-indents/:id/edit" element={<SamplingIndentForm />} />
          <Route path="sampling-records-new" element={<SamplingRecordNewList />} />
          <Route path="sampling-records-new/new" element={<SamplingRecordNewForm />} />
          <Route path="sampling-records-new/:id" element={<SamplingRecordNewForm />} />
          <Route path="sampling-records-new/:id/edit" element={<SamplingRecordNewForm />} />
          <Route path="merchants" element={<Merchants />} />
          <Route path="buyers" element={<Buyers />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
