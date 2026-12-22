import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { api } from './api/client.js'
import RentalRequest from './pages/RentalRequest.jsx'

function Home() {
  const [status, setStatus] = useState('Checking the local API…')

  useEffect(() => {
    const controller = new AbortController()
    api('/meta', { signal: controller.signal })
      .then(({ scenario }) => {
        setStatus(scenario === 'campus-share'
          ? 'CampusShare API connected'
          : 'Set SCENARIO=campus-share and restart the API.')
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('Start the API on port 3001 and refresh this page.')
        }
      })
    return () => controller.abort()
  }, [])

  return (
    <main className="starter">
      <h1>CampusShare</h1>
      <p>Borrow, lend and rent equipment on campus.</p>
      <p role="status">{status}</p>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/listings/:id/request" element={<RentalRequest />} />
      <Route path="*" element={<main className="starter">
        <h1>Page not found</h1>
        <Link to="/">Back to CampusShare</Link>
      </main>} />
    </Routes>
  )
}
