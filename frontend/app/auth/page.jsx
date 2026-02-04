'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import styles from './page.module.css'

export default function AuthPage() {
    const router = useRouter()
    const [activeForm, setActiveForm] = useState('login') // 'login', 'signup', 'forgot'
    const [isFlipping, setIsFlipping] = useState(false)
    const [flipDirection, setFlipDirection] = useState('') // 'flip-left', 'flip-right'
    const [showWelcome, setShowWelcome] = useState(false)
    const [forgotPasswordStep, setForgotPasswordStep] = useState(1)
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        name: '',
        gender: 'male',
        role: 'analyst',
        country: 'India'
    })
    const [forgotData, setForgotData] = useState({
        email: '',
        name: '',
        previousPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const flipTo = (form, direction = 'flip-left') => {
        if (isFlipping || activeForm === form) return
        setIsFlipping(true)
        setFlipDirection(direction)
        setLoading(false)
        setError('')
        
        setTimeout(() => {
            setActiveForm(form)
            if (form === 'login' || form === 'signup') {
                setFormData({
                    email: '',
                    password: '',
                    confirmPassword: '',
                    name: '',
                    gender: 'male',
                    role: 'analyst',
                    country: 'India'
                })
            }
            if (form === 'forgot') {
                setForgotPasswordStep(1)
                setForgotData({
                    email: '',
                    name: '',
                    previousPassword: '',
                    newPassword: '',
                    confirmNewPassword: ''
                })
            }
            setSuccess('')
        }, 250)
        
        setTimeout(() => {
            setIsFlipping(false)
            setFlipDirection('')
        }, 500)
    }

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
        setError('')
    }

    const handleForgotChange = (e) => {
        setForgotData({
            ...forgotData,
            [e.target.name]: e.target.value
        })
        setError('')
    }

    const handleForgotPasswordSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        if (forgotPasswordStep === 1) {
            if (!forgotData.email || !forgotData.name) {
                setError('Please enter both email and name')
                setLoading(false)
                return
            }

            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '{}')
            const user = registeredUsers[forgotData.email.toLowerCase()]

            if (!user) {
                setError('No account found with this email')
                setLoading(false)
                return
            }

            if (user.name.toLowerCase() !== forgotData.name.toLowerCase()) {
                setError('Name does not match our records')
                setLoading(false)
                return
            }

            await new Promise(resolve => setTimeout(resolve, 500))
            setForgotPasswordStep(2)
            setLoading(false)
        } else {
            if (!forgotData.previousPassword || !forgotData.newPassword || !forgotData.confirmNewPassword) {
                setError('Please fill in all password fields')
                setLoading(false)
                return
            }

            if (forgotData.newPassword.length < 6) {
                setError('New password must be at least 6 characters')
                setLoading(false)
                return
            }

            if (forgotData.newPassword !== forgotData.confirmNewPassword) {
                setError('New passwords do not match')
                setLoading(false)
                return
            }

            await new Promise(resolve => setTimeout(resolve, 1500))
            setSuccess('Password changed successfully!')
            setLoading(false)

            setTimeout(() => {
                flipTo('login', 'flip-right')
                setFormData(prev => ({
                    ...prev,
                    email: forgotData.email,
                    password: ''
                }))
            }, 1500)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        if (!formData.email || !formData.password) {
            setError('Please fill in all required fields')
            setLoading(false)
            return
        }

        if (activeForm === 'signup') {
            if (formData.password !== formData.confirmPassword) {
                setError('Passwords do not match')
                setLoading(false)
                return
            }
            if (!formData.name) {
                setError('Please enter your name')
                setLoading(false)
                return
            }
        }

        try {
            await new Promise(resolve => setTimeout(resolve, 1500))

            if (activeForm === 'signup') {
                // Map role codes to full names
                const roleNames = {
                    'analyst': 'Market Analyst',
                    'manager': 'Intelligence Manager',
                    'executive': 'Executive Leadership',
                    'admin': 'Administrator'
                }
                const now = new Date()
                const joiningDateTime = now.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                }) + ' at ' + now.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                })
                
                const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '{}')
                registeredUsers[formData.email.toLowerCase()] = {
                    email: formData.email,
                    name: formData.name,
                    gender: formData.gender,
                    role: roleNames[formData.role] || formData.role,
                    country: formData.country,
                    joiningDateTime: joiningDateTime
                }
                localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
                
                const savedEmail = formData.email
                const savedName = formData.name
                
                setLoading(false)
                setSuccess('Account created successfully!')
                
                setTimeout(() => {
                    flipTo('login', 'flip-right')
                    setTimeout(() => {
                        setFormData(prev => ({
                            ...prev,
                            email: savedEmail,
                            name: savedName,
                            password: '',
                            confirmPassword: ''
                        }))
                    }, 300)
                }, 1000)
                return
            }

            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '{}')
            const registeredUser = registeredUsers[formData.email.toLowerCase()]
            
            const userData = {
                email: formData.email,
                name: registeredUser?.name || 'User',
                gender: registeredUser?.gender || 'male',
                role: registeredUser?.role || 'Market Analyst',
                country: registeredUser?.country || 'India',
                joiningDateTime: registeredUser?.joiningDateTime || new Date().toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                }) + ' at ' + new Date().toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit'
                }),
                isAuthenticated: true
            }
            
            localStorage.setItem('user', JSON.stringify(userData))

            setLoading(false)
            setShowWelcome(true)
            
            setTimeout(() => {
                router.push('/voice-capture')
            }, 2500)
        } catch (err) {
            setError('Authentication failed. Please try again.')
            setLoading(false)
        }
    }

    // Welcome Screen
    if (showWelcome) {
        return (
            <div className={styles.welcomeScreen}>
                <div className={styles.welcomeContent}>
                    <h1 className={styles.welcomeTitle}>
                        <span className={styles.welcomeWord}>Welcome</span>
                        <span className={styles.welcomeWord}>to</span>
                        <span className={styles.welcomeBrand}>SKYLYTICS</span>
                    </h1>
                    <div className={styles.welcomeLoader}>
                        <div className={styles.welcomeLoaderBar}></div>
                    </div>
                    <p className={styles.welcomeSubtitle}>Preparing your dashboard...</p>
                </div>
            </div>
        )
    }

    // Render Login Form
    const renderLoginForm = () => (
        <>
            <div className={styles.authHeader}>
                <h1 className={styles.authTitle}>Welcome Back</h1>
                <p className={styles.authSubtitle}>Sign in to access market intelligence</p>
            </div>

            <div className={styles.toggle}>
                <button
                    className={`${styles.toggleBtn} ${styles.active}`}
                    onClick={() => {}}
                >
                    Sign In
                </button>
                <button
                    className={styles.toggleBtn}
                    onClick={() => flipTo('signup', 'flip-left')}
                >
                    Sign Up
                </button>
                <div className={styles.toggleIndicator} style={{ transform: 'translateX(0)' }} />
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.inputGroup}>
                    <label className={styles.label}>Email Address</label>
                    <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>✉️</span>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.inputGroup}>
                    <label className={styles.label}>Password</label>
                    <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>🔒</span>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.forgotPassword}>
                    <a href="#" onClick={(e) => { e.preventDefault(); flipTo('forgot', 'flip-left'); }}>
                        Forgot Password?
                    </a>
                </div>

                {error && (
                    <div className={styles.error}>
                        <span>⚠️</span> {error}
                    </div>
                )}

                <button type="submit" className={styles.submitBtn} disabled={loading}>
                    {loading ? <span className={styles.loader}></span> : 'Sign In'}
                </button>
            </form>
        </>
    )

    // Render Signup Form
    const renderSignupForm = () => (
        <>
            <div className={styles.authHeader}>
                <h1 className={styles.authTitle}>Create Account</h1>
                <p className={styles.authSubtitle}>Join the aviation intelligence platform</p>
            </div>

            <div className={styles.toggle}>
                <button
                    className={styles.toggleBtn}
                    onClick={() => flipTo('login', 'flip-right')}
                >
                    Sign In
                </button>
                <button
                    className={`${styles.toggleBtn} ${styles.active}`}
                    onClick={() => {}}
                >
                    Sign Up
                </button>
                <div className={styles.toggleIndicator} style={{ transform: 'translateX(100%)' }} />
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.inputGroup}>
                    <label className={styles.label}>Full Name</label>
                    <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>👤</span>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.inputGroup}>
                    <label className={styles.label}>Email Address</label>
                    <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>✉️</span>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.inputGroup}>
                    <label className={styles.label}>Password</label>
                    <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>🔒</span>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.inputGroup}>
                    <label className={styles.label}>Confirm Password</label>
                    <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>🔒</span>
                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            className={styles.input}
                        />
                    </div>
                </div>

                <div className={styles.rowInputs}>
                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Gender</label>
                        <div className={styles.inputWrapper}>
                            <span className={styles.inputIcon}>👤</span>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className={styles.select}
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                            </select>
                        </div>
                    </div>

                    <div className={styles.inputGroup}>
                        <label className={styles.label}>Role</label>
                        <div className={styles.inputWrapper}>
                            <span className={styles.inputIcon}>💼</span>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className={styles.select}
                            >
                                <option value="analyst">Market Analyst</option>
                                <option value="manager">Intelligence Manager</option>
                                <option value="executive">Executive Leadership</option>
                                <option value="admin">Administrator</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className={styles.inputGroup}>
                    <label className={styles.label}>Country</label>
                    <div className={styles.inputWrapper}>
                        <span className={styles.inputIcon}>🌍</span>
                        <select
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            className={styles.select}
                        >
                            <option value="India">India</option>
                            <option value="Philippines">Philippines</option>
                            <option value="Indonesia">Indonesia</option>
                        </select>
                    </div>
                </div>

                {error && (
                    <div className={styles.error}>
                        <span>⚠️</span> {error}
                    </div>
                )}

                {success && (
                    <div className={styles.success}>
                        <span>✅</span> {success}
                    </div>
                )}

                <button type="submit" className={styles.submitBtn} disabled={loading}>
                    {loading ? <span className={styles.loader}></span> : 'Create Account'}
                </button>
            </form>
        </>
    )

    // Render Forgot Password Form
    const renderForgotForm = () => (
        <>
            <div className={styles.authHeader}>
                <h1 className={styles.authTitle}>Reset Password</h1>
                <p className={styles.authSubtitle}>
                    {forgotPasswordStep === 1 
                        ? 'Enter your account details to verify' 
                        : 'Create your new password'}
                </p>
            </div>

            <div className={styles.stepIndicator}>
                <div className={`${styles.step} ${forgotPasswordStep >= 1 ? styles.activeStep : ''}`}>
                    <span className={styles.stepNumber}>1</span>
                    <span className={styles.stepLabel}>Verify</span>
                </div>
                <div className={styles.stepLine}></div>
                <div className={`${styles.step} ${forgotPasswordStep >= 2 ? styles.activeStep : ''}`}>
                    <span className={styles.stepNumber}>2</span>
                    <span className={styles.stepLabel}>Reset</span>
                </div>
            </div>

            <form onSubmit={handleForgotPasswordSubmit} className={styles.form}>
                {forgotPasswordStep === 1 ? (
                    <>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Email Address</label>
                            <div className={styles.inputWrapper}>
                                <span className={styles.inputIcon}>✉️</span>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Enter your registered email"
                                    value={forgotData.email}
                                    onChange={handleForgotChange}
                                    className={styles.input}
                                />
                            </div>
                        </div>

                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Full Name</label>
                            <div className={styles.inputWrapper}>
                                <span className={styles.inputIcon}>👤</span>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your registered name"
                                    value={forgotData.name}
                                    onChange={handleForgotChange}
                                    className={styles.input}
                                />
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <div className={styles.inputGroup}>
                            <label className={styles.label}>Previous Password</label>
                            <div className={styles.inputWrapper}>
                                <span className={styles.inputIcon}>🔐</span>
                                <input
                                    type="password"
                                    name="previousPassword"
                                    placeholder="Enter your previous password"
                                    value={forgotData.previousPassword}
                                    onChange={handleForgotChange}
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
                                    placeholder="Enter new password"
                                    value={forgotData.newPassword}
                                    onChange={handleForgotChange}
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
                                    name="confirmNewPassword"
                                    placeholder="Confirm new password"
                                    value={forgotData.confirmNewPassword}
                                    onChange={handleForgotChange}
                                    className={styles.input}
                                />
                            </div>
                        </div>
                    </>
                )}

                {error && (
                    <div className={styles.error}>
                        <span>⚠️</span> {error}
                    </div>
                )}

                {success && (
                    <div className={styles.success}>
                        <span>✅</span> {success}
                    </div>
                )}

                <button type="submit" className={styles.submitBtn} disabled={loading}>
                    {loading ? (
                        <span className={styles.loader}></span>
                    ) : (
                        forgotPasswordStep === 1 ? 'Verify & Continue' : 'Change Password'
                    )}
                </button>

                <button
                    type="button"
                    className={styles.backBtn}
                    onClick={() => flipTo('login', 'flip-right')}
                >
                    ← Back to Login
                </button>
            </form>
        </>
    )

    return (
        <div className={styles.authPage}>
            <div className={styles.backgroundEffects}>
                <div className={styles.gradientOrb1}></div>
                <div className={styles.gradientOrb2}></div>
                <div className={styles.gridPattern}></div>
            </div>

            <div className={styles.cardContainer}>
                <div className={`${styles.authCard} ${isFlipping ? styles[flipDirection] : ''}`}>
                    {activeForm === 'login' && renderLoginForm()}
                    {activeForm === 'signup' && renderSignupForm()}
                    {activeForm === 'forgot' && renderForgotForm()}
                </div>
            </div>
        </div>
    )
}
