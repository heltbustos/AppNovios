import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Dates from './pages/Dates'
import Distance from './pages/Distance'
import Canvas from './pages/Canvas'
import Diary from './pages/Diary'





function PrivateRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-light">
        <div className="animate-pulse text-brand-red font-medium">Loading...</div>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" />

  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth />} />
      <Route path="/" element={
        <PrivateRoute>
          <Dashboard />
        </PrivateRoute>
      } />
      <Route path="/dates" element={
        <PrivateRoute>
          <Dates />
        </PrivateRoute>
      } />
      <Route path="/distance" element={
        <PrivateRoute>
          <Distance />
        </PrivateRoute>
      } />
      <Route path="/canvas" element={
        <PrivateRoute>
          <Canvas />
        </PrivateRoute>
      } />
      <Route path="/diary" element={
        <PrivateRoute>
          <Diary />
        </PrivateRoute>
      } />
    </Routes>




  )
}
