'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import styles from './Navbar.module.css'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [showLogoutModal, setShowLogoutModal] = useState(false)

  const navItems = [
    { href: '/dashboard', icon: '📊', label: 'Dashboard' },
    { href: '/voice-capture', icon: '🎤', label: 'Voice Capture' },
    { href: '/insights', icon: '📈', label: 'Insights' },
    { href: '/updates', icon: '📰', label: 'Updates' },
    { href: '/alerts', icon: '🔔', label: 'Alerts' },
    { href: '/settings', icon: '⚙️', label: 'Settings' },
  ]

  return (
    <>
    <nav className={styles.navbar}>
      {/* Branding Section */}
      <div className={styles.brandingSection}>
        <h1 className={styles.brandName}>SKYLYTICS</h1>
        <p className={styles.brandTagline}>Aviation Intelligence</p>
      </div>

      {/* Navigation Items */}
      <div className={styles.section}>
        <div className={styles.navItems}>
          {navItems.map((item) => {
            const isActive = pathname === item.href ||
              (item.href !== '/' && pathname?.startsWith(item.href))
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${isActive ? styles.active : ''}`}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
            )
          })}
          <button 
            className={styles.navItem}
            onClick={() => setShowLogoutModal(true)}
          >
            <span className={styles.navIcon}>🚪</span>
            <span className={styles.navLabel}>Log Out</span>
          </button>
        </div>
      </div>
    </nav>

    {/* Logout Confirmation Modal */}
    {showLogoutModal && (
      <div className={styles.modalOverlay} onClick={() => setShowLogoutModal(false)}>
        <div className={styles.logoutModal} onClick={(e) => e.stopPropagation()}>
          <div className={styles.logoutIcon}>🚪</div>
          <h2 className={styles.logoutTitle}>Confirm Logout</h2>
          <p className={styles.logoutMessage}>
            Are you sure you want to log out of your account?
          </p>
          <div className={styles.logoutButtons}>
            <button 
              className={styles.cancelBtn}
              onClick={() => setShowLogoutModal(false)}
            >
              Cancel
            </button>
            <button 
              className={styles.confirmBtn}
              onClick={() => {
                localStorage.removeItem('user')
                setShowLogoutModal(false)
                router.push('/auth')
              }}
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  )
}
