'use client'

import { usePathname } from 'next/navigation'
import './globals.css'
import Navbar from '../components/Navbar'
import Header from '../components/Header'

export default function RootLayout({ children }) {
  const pathname = usePathname()
  const isAuthPage = pathname?.startsWith('/auth')

  if (isAuthPage) {
    // Auth pages get a clean layout without navbar/header
    return (
      <html lang="en">
        <head>
          <title>Login - SKYLYTICS</title>
          <meta name="description" content="Sign in to access Aviation Intelligence Platform" />
          <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        </head>
        <body>
          {children}
        </body>
      </html>
    )
  }

  // Regular pages get the full layout
  return (
    <html lang="en">
      <head>
        <title>SKYLYTICS - Aviation Intelligence Platform</title>
        <meta name="description" content="AI-Driven Market Intelligence Platform for Aviation" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body>
        <div style={{ display: 'flex', minHeight: '100vh' }}>
          <Navbar />
          <div style={{ flex: 1, marginLeft: '240px', display: 'flex', flexDirection: 'column' }}>
            <Header />
            <main style={{ flex: 1, overflow: 'auto' }}>
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
