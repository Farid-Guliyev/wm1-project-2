import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router'
import { api } from './api/client.js'

import UserSwitcher from './components/UserSwitcher.jsx'
import { useUser } from './context/UserContext.jsx'
import MyProfile from './pages/MyProfile.jsx'
import PublicProfile from './pages/PublicProfile.jsx'
import './App.css'
import Dashboard from './pages/Dashboard.jsx'
import Transactions from './pages/Transactions.jsx'
import TransactionDetails from './pages/TransactionDetails.jsx'

function Home() {
  const [status, setStatus] = useState('Checking the local API…')

  useEffect(() => {
    const controller = new AbortController()

    api('/meta', { signal: controller.signal })
      .then(({ scenario }) => {
        setStatus(
          scenario === 'campus-share'
            ? 'CampusShare API connected'
            : 'Set SCENARIO=campus-share and restart the API.'
        )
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

function Navigation() {
  const { user } = useUser()

  const roles = user?.roles ?? []
  const canDiscover = roles.includes('consumer') ||
                      roles.includes('provider')

  return (
    <nav className="main-navigation">
      {canDiscover && (
        <>
          <Link to="/listings">Discover</Link>
          <Link to="/favourites">Favourites</Link>
        </>
      )}

      {roles.includes('provider') && (
        <Link to="/my-listings">My Listings</Link>
      )}

      {user && (
        <>
          <Link to="/transactions">Transactions</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/profile">My Profile</Link>
        </>
      )}
    </nav>
  )
}

export default function App() {
  return (
    <>
      <UserSwitcher />
      <Navigation />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/transactions/:id" element={<TransactionDetails />} />
        <Route path="/users/:id" element={<PublicProfile />} />

        <Route
          path="*"
          element={
            <main className="starter">
              <h1>Page not found</h1>
              <Link to="/">Back to CampusShare</Link>
            </main>
          }
        />
      </Routes>
    </>
  )
}