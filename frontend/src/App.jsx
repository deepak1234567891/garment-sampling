// Garment Sampling Management System - Production Deployment
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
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
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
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
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
