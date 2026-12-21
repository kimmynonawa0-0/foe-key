import { Outlet } from 'react-router-dom'
import { TabBar } from '../components/ui/TabBar'
import { TopBar } from '../components/ui/TopBar'

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <TopBar />
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-5 pb-28">
        <Outlet />
      </main>
      <TabBar />
    </div>
  )
}
