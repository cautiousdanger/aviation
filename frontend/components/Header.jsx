'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './Header.module.css'

// Map role codes to full designation names
const roleDisplayNames = {
  'analyst': 'Market Analyst',
  'manager': 'Intelligence Manager',
  'executive': 'Executive Leadership',
  'admin': 'Administrator',
  'Market Analyst': 'Market Analyst',
  'Intelligence Manager': 'Intelligence Manager',
  'Executive Leadership': 'Executive Leadership',
  'Administrator': 'Administrator'
}

// Map pathnames to page titles
const pageNames = {
  '/dashboard': { title: 'Dashboard' },
  '/voice-capture': { title: 'Voice Capture'},
  '/insights': { title: 'Insights' },
  '/updates': { title: 'Updates' },
  '/alerts': { title: 'Alerts'},
  '/settings': { title: 'Settings' },
}

// Page section navigation
const pageSections = {
  '/dashboard': [
    { id: 'themes', label: 'Emerging Themes', icon: '✨' },
    { id: 'trends', label: 'Trend Overview', icon: '📈' },
    { id: 'airlines', label: 'Top Airlines', icon: '✈️' },
    { id: 'recent', label: 'Recent Insights', icon: '🔍' },
  ],
  '/insights': [
    { id: 'history', label: 'Recording History', icon: '📜' },
    { id: 'airline-insights', label: 'Airline Insights', icon: '✈️' },
    { id: 'signals', label: 'Signals & Trends', icon: '📈' },
    { id: 'heatmap', label: 'Heatmap', icon: '🗺️' },
  ]
}

export default function Header() {
  const pathname = usePathname()
  const [userName, setUserName] = useState('')
  const [userRole, setUserRole] = useState('')
  const [userCountry, setUserCountry] = useState('')
  const [joiningDateTime, setJoiningDateTime] = useState('')
  const [showProfileModal, setShowProfileModal] = useState(false)

  // Get current page info
  const currentPage = pageNames[pathname] || { title: 'Dashboard', icon: '📊' }
  const currentSections = pageSections[pathname] || []
  const hasSubNav = currentSections.length > 0
  const [activeSection, setActiveSection] = useState(currentSections[0]?.id || 'stats')

  // Reset active section when page changes
  useEffect(() => {
    if (currentSections.length > 0) {
      setActiveSection(currentSections[0].id)
    }
  }, [pathname])

  // Scroll to section handler
  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveSection(sectionId)
    }
  }

  // Track active section on scroll
  useEffect(() => {
    if (!hasSubNav) return

    const handleScroll = () => {
      const sections = currentSections.map(s => s.id)
      for (const sectionId of [...sections].reverse()) {
        const element = document.getElementById(sectionId)
        if (element) {
          const rect = element.getBoundingClientRect()
          if (rect.top <= 150) {
            setActiveSection(sectionId)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [hasSubNav, currentSections])

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const user = JSON.parse(userStr)
        setUserName(user.name || 'User')
        const fullRole = roleDisplayNames[user.role] || user.role || 'Market Analyst'
        setUserRole(fullRole)
        setUserCountry(user.country || 'India')
        
        if (user.joiningDateTime) {
          setJoiningDateTime(user.joiningDateTime)
        } else {
          const now = new Date()
          const dateTime = now.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }) + ' at ' + now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
          })
          setJoiningDateTime(dateTime)
          user.joiningDateTime = dateTime
          localStorage.setItem('user', JSON.stringify(user))
        }
      } catch (e) {
        console.error('Error parsing user:', e)
      }
    }
  }, [])

  return (
    <>
      <header className={styles.header}>
        <div className={styles.leftSection}>
          {/* Empty left section for balance */}
        </div>
        
        <div className={styles.pageTitle}>
          <span className={styles.pageIcon}>{currentPage.icon}</span>
          <h1 className={styles.pageName}>{currentPage.title}</h1>
        </div>
        
        <div className={styles.rightSection}>
          <Link href="/alerts" className={styles.iconButton}>
            <span className={styles.bellIcon}>🔔</span>
            <span className={styles.notificationDot}></span>
          </Link>
          
          <button 
            className={styles.profileButton}
            onClick={() => setShowProfileModal(true)}
          >
            <span className={styles.profileInitial}>{userName.charAt(0) || 'U'}</span>
          </button>
        </div>
      </header>

      {/* Page Sub Navigation */}
      {hasSubNav && (
        <nav className={styles.subNav}>
          <div className={styles.subNavContainer}>
            {currentSections.map((section) => (
              <button
                key={section.id}
                className={`${styles.subNavItem} ${activeSection === section.id ? styles.subNavItemActive : ''}`}
                onClick={() => scrollToSection(section.id)}
              >
                <span className={styles.subNavIcon}>{section.icon}</span>
                <span className={styles.subNavLabel}>{section.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Profile Modal */}
      {showProfileModal && (
        <div className={styles.modalOverlay} onClick={() => setShowProfileModal(false)}>
          <div className={styles.profileModal} onClick={(e) => e.stopPropagation()}>
            <button 
              className={styles.modalClose}
              onClick={() => setShowProfileModal(false)}
            >
              ✕
            </button>
            <div className={styles.modalHeader}>
              <div className={styles.modalAvatar}>
                {userName.charAt(0) || 'U'}
              </div>
              <h2 className={styles.modalName}>{userName || 'User'}</h2>
              <span className={styles.modalRole}>{userRole || 'Market Analyst'}</span>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.modalItem}>
                <span className={styles.modalIcon}>👤</span>
                <div className={styles.modalContent}>
                  <span className={styles.modalLabel}>Full Name</span>
                  <span className={styles.modalValue}>{userName || 'User'}</span>
                </div>
              </div>
              <div className={styles.modalItem}>
                <span className={styles.modalIcon}>💼</span>
                <div className={styles.modalContent}>
                  <span className={styles.modalLabel}>Designation</span>
                  <span className={styles.modalValue}>{userRole || 'Market Analyst'}</span>
                </div>
              </div>
              <div className={styles.modalItem}>
                <span className={styles.modalIcon}>🌍</span>
                <div className={styles.modalContent}>
                  <span className={styles.modalLabel}>Country</span>
                  <span className={styles.modalValue}>{userCountry || 'India'}</span>
                </div>
              </div>
              <div className={styles.modalItem}>
                <span className={styles.modalIcon}>📅</span>
                <div className={styles.modalContent}>
                  <span className={styles.modalLabel}>Joined On</span>
                  <span className={styles.modalValue}>{joiningDateTime || 'Today'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
