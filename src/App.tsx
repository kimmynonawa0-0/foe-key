import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './app/Layout'
import { SessionProvider } from './lib/session'
import { AuthPage } from './pages/AuthPage'
import { HomePage } from './pages/HomePage'
import { TokensPage } from './pages/dev/TokensPage'
import { UsPage } from './pages/UsPage'
import { WallPage } from './pages/WallPage'

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Routes>
          <Route path="auth" element={<AuthPage />} />
          <Route element={<Layout />}>
            {import.meta.env.DEV && <Route path="dev/tokens" element={<TokensPage />} />}
            <Route index element={<HomePage />} />
            <Route path="wall" element={<WallPage />} />
            <Route path="us" element={<UsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  )
}
