'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import styles from './page.module.css'

export default function SettingsPage() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const userData = JSON.parse(userStr)
        setUser(userData)
      } catch (e) {
        console.error('Error parsing user data:', e)
        router.push('/auth')
      }
    } else {
      router.push('/auth')
    }
  }, [router])

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    })
    setPasswordError('')
    setPasswordSuccess('')
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    // Validation
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setPasswordError('Please fill in all password fields')
      return
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters')
      return
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('New passwords do not match')
      return
    }

    setIsChangingPassword(true)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))
      
      setPasswordSuccess('Password changed successfully!')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
    } catch (err) {
      setPasswordError('Failed to change password. Please try again.')
    } finally {
      setIsChangingPassword(false)
    }
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.loadingSpinner}></div>
          <p>Loading settings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage your account settings and preferences</p>
      </div>

      <div className={styles.content}>
        {/* Profile Information Section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionIcon}>👤</span>
            <h2 className={styles.sectionTitle}>Profile Information</h2>
          </div>
          <p className={styles.sectionDesc}>Your account details (read-only)</p>

          <div className={styles.profileGrid}>
            <div className={styles.profileItem}>
              <label className={styles.label}>Full Name</label>
              <div className={styles.valueBox}>
                <span className={styles.valueIcon}>👤</span>
                <span className={styles.value}>{user.name || 'Not set'}</span>
              </div>
            </div>

            <div className={styles.profileItem}>
              <label className={styles.label}>Email Address</label>
              <div className={styles.valueBox}>
                <span className={styles.valueIcon}>📧</span>
                <span className={styles.value}>{user.email || 'Not set'}</span>
              </div>
            </div>

            <div className={styles.profileItem}>
              <label className={styles.label}>Gender</label>
              <div className={styles.valueBox}>
                <span className={styles.valueIcon}>{user.gender === 'female' ? '👩' : '👨'}</span>
                <span className={styles.value}>{user.gender === 'female' ? 'Female' : 'Male'}</span>
              </div>
            </div>

            <div className={styles.profileItem}>
              <label className={styles.label}>Role</label>
              <div className={styles.valueBox}>
                <span className={styles.valueIcon}>💼</span>
                <span className={styles.value} style={{ textTransform: 'capitalize' }}>{user.role || 'Analyst'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Change Password Section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionIcon}>🔐</span>
            <h2 className={styles.sectionTitle}>Change Password</h2>
          </div>
          <p className={styles.sectionDesc}>Update your password to keep your account secure</p>

          <form onSubmit={handlePasswordSubmit} className={styles.passwordForm}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Current Password</label>
              <div className={styles.inputWrapper}>
                <span className={styles.inputIcon}>🔒</span>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter current password"
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>New Password</label>
              <div className={styles.inputWrapper}>
                <span className={styles.inputIcon}>🔑</span>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="Enter new password"
                  className={styles.input}
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label className={styles.label}>Confirm New Password</label>
              <div className={styles.inputWrapper}>
                <span className={styles.inputIcon}>🔑</span>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="Confirm new password"
                  className={styles.input}
                />
              </div>
            </div>

            {passwordError && (
              <div className={styles.errorMessage}>
                <span>⚠️</span> {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className={styles.successMessage}>
                <span>✅</span> {passwordSuccess}
              </div>
            )}

            <button 
              type="submit" 
              className={styles.submitButton}
              disabled={isChangingPassword}
            >
              {isChangingPassword ? (
                <>
                  <span className={styles.buttonSpinner}></span>
                  Changing Password...
                </>
              ) : (
                <>
                  <span>🔐</span>
                  Change Password
                </>
              )}
            </button>
          </form>
        </div>

        {/* Account Status Section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionIcon}>✅</span>
            <h2 className={styles.sectionTitle}>Account Status</h2>
          </div>
          <div className={styles.statusCard}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Account Status</span>
              <span className={styles.statusBadge} data-status="active">Active</span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>Authentication</span>
              <span className={styles.statusBadge} data-status="verified">Verified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}



