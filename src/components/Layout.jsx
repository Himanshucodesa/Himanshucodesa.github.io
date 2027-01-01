import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { storyPaths } from './ShutterSequence.jsx'

export default function Layout() {
  const { pathname } = useLocation()
  const story = storyPaths.includes(pathname)
  useEffect(() => {
    // Jump, don't glide: a new page should start at the top immediately.
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className={`layout ${story ? 'layout--story' : ''}`}>
      <Header />
      <main className="main">
        {/* Keyed so each route fades in as a fresh page; the story stays mounted
            while its scenes change the path. */}
        <div key={story ? 'story' : pathname} className="page">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  )
}
