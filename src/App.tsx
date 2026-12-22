import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './app/Layout'
import { HomePage } from './pages/HomePage'
import { TokensPage } from './pages/dev/TokensPage'
import { UsPage } from './pages/UsPage'
import { WallPage } from './pages/WallPage'
import { SessionProvider } from './lib/session'

export default function App() {
  return (
    <BrowserRouter>
      <SessionProvider>
        <Routes>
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
