import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { AdminProvider, useAdmin } from './state.jsx'
import Layout from './Layout.jsx'
import Login from './screens/Login.jsx'
import Dashboard from './screens/Dashboard.jsx'
import Pages from './screens/Pages.jsx'
import PageEditor from './screens/PageEditor.jsx'
import Services from './screens/Services.jsx'
import Academy, { CourseEditor } from './screens/Academy.jsx'
import Team from './screens/Team.jsx'
import Cases from './screens/Cases.jsx'
import Media from './screens/Media.jsx'
import Submissions from './screens/Submissions.jsx'
import Bookings from './screens/Bookings.jsx'
import Settings from './screens/Settings.jsx'
import Users from './screens/Users.jsx'

function Guard() {
  const { session } = useAdmin(); const loc = useLocation()
  if (!session) return <Navigate to="/admin/login" replace state={{ from: loc.pathname }} />
  return (
    <Layout>
      <Routes>
        <Route index element={<Dashboard />} />
        <Route path="pages" element={<Pages />} />
        <Route path="pages/:id" element={<PageEditor />} />
        <Route path="services" element={<Services />} />
        <Route path="academy" element={<Academy />} />
        <Route path="academy/:slug" element={<CourseEditor />} />
        <Route path="team" element={<Team />} />
        <Route path="case-studies" element={<Cases />} />
        <Route path="media" element={<Media />} />
        <Route path="submissions" element={<Submissions />} />
        <Route path="bookings" element={<Bookings />} />
        <Route path="settings" element={<Settings />} />
        <Route path="users" element={<Users />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </Layout>
  )
}

export default function AdminApp() {
  return (
    <AdminProvider>
      <MotionConfig reducedMotion="user">
        <Routes>
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin/*" element={<Guard />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </MotionConfig>
    </AdminProvider>
  )
}
