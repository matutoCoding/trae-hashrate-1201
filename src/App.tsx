import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import Dashboard from '@/pages/Dashboard'
import Venues from '@/pages/Venues'
import Periodic from '@/pages/Periodic'
import Quota from '@/pages/Quota'
import Transactions from '@/pages/Transactions'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/venues" element={<Venues />} />
          <Route path="/venues/:id" element={<Venues />} />
          <Route path="/periodic" element={<Periodic />} />
          <Route path="/quota" element={<Quota />} />
          <Route path="/transactions" element={<Transactions />} />
        </Route>
      </Routes>
    </Router>
  )
}
