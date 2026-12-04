import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { PublicOnlyRoute } from './components/auth/PublicOnlyRoute'
import { AppLayout } from './components/layout/AppLayout'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { ChannelPage } from './pages/ChannelPage'
import { DashboardPage } from './pages/DashboardPage'
import { EditVideoPage } from './pages/EditVideoPage'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { LandingPage } from './pages/LandingPage'
import { LikedVideosPage } from './pages/LikedVideosPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PlaylistDetailPage } from './pages/PlaylistDetailPage'
import { PlaylistsPage } from './pages/PlaylistsPage'
import { RegisterPage } from './pages/RegisterPage'
import { SettingsPage } from './pages/SettingsPage'
import { SubscriptionsPage } from './pages/SubscriptionsPage'
import { UploadVideoPage } from './pages/UploadVideoPage'
import { WatchPage } from './pages/WatchPage'

function ChannelAliasRedirect() {
  const { username } = useParams()
  return <Navigate to={`/c/${username}`} replace />
}

export function App() {
  return (
    <ErrorBoundary>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/feed" element={<HomePage />} />
            <Route path="/watch/:videoId" element={<WatchPage />} />
            <Route path="/c/:username" element={<ChannelPage />} />
            <Route
              path="/channel/:username"
              element={<ChannelAliasRedirect />}
            />
            <Route path="/subscriptions" element={<SubscriptionsPage />} />
            <Route path="/liked" element={<LikedVideosPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route
              path="/playlists/:playlistId"
              element={<PlaylistDetailPage />}
            />
            <Route path="/studio" element={<DashboardPage />} />
            <Route path="/studio/upload" element={<UploadVideoPage />} />
            <Route path="/studio/edit/:videoId" element={<EditVideoPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
