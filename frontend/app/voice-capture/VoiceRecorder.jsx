'use client'

import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import styles from './VoiceRecorder.module.css'

export default function VoiceRecorder({ onTranscription, onRecordingState }) {
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState(null)
  const [audioUrl, setAudioUrl] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showGreeting, setShowGreeting] = useState(true)
  const [userName, setUserName] = useState('')
  const [userGender, setUserGender] = useState('male')
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])

  useEffect(() => {
    // Get user info from localStorage
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      setUserName(user.name || 'User')
      setUserGender(user.gender || 'male')
    }
    
    // Preload voices
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices()
    }
  }, [])

  const speakGreeting = () => {
    const greetingText = userGender === 'female' 
      ? `Welcome Madam ${userName}` 
      : `Welcome Sir ${userName}`
    
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel()
      
      const utterance = new SpeechSynthesisUtterance(greetingText)
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 1
      utterance.lang = 'en-US'
      
      // Try to get a good voice
      const voices = window.speechSynthesis.getVoices()
      if (voices.length > 0) {
        const preferredVoice = voices.find(voice => 
          voice.lang.includes('en') && (voice.name.includes('Google') || voice.name.includes('Microsoft') || voice.name.includes('Samantha'))
        ) || voices.find(voice => voice.lang.includes('en'))
        
        if (preferredVoice) {
          utterance.voice = preferredVoice
        }
      }
      
      window.speechSynthesis.speak(utterance)
    }
  }

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        alert('Audio recording is not supported in this browser or context. Please ensure you are using a secure connection (HTTPS) or localhost.')
        return
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setAudioBlob(blob)
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      onRecordingState(true)
    } catch (error) {
      console.error('Error accessing microphone:', error)
      alert('Could not access microphone. Please check permissions.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      onRecordingState(false)
    }
  }

  const handleTranscribe = async () => {
    if (!audioBlob) return

    setIsProcessing(true)
    try {
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')

      const response = await axios.post('/api/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 2 minutes timeout for transcription + analysis
      })

      if (response.data.error) {
        throw new Error(response.data.error)
      }

      onTranscription(response.data)
    } catch (error) {
      console.error('Transcription error:', error)
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.detail || 
                          error.message || 
                          'Failed to transcribe audio. Please check your connection and try again.'
      alert(errorMessage)
      onTranscription(null)
    } finally {
      setIsProcessing(false)
    }
  }

  const resetRecording = () => {
    setAudioBlob(null)
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }
    onTranscription(null)
  }

  const greeting = userGender === 'female' ? 'Welcome Madam' : 'Welcome Sir'

  const handleWalkieTalkieClick = () => {
    if (showGreeting) {
      // Speak the greeting when tapped
      speakGreeting()
      setShowGreeting(false)
    } else if (!isRecording && !audioBlob) {
      startRecording()
    } else if (isRecording) {
      stopRecording()
    }
  }

  return (
    <div className={styles.recorder}>
      {/* Walkie Talkie Interface */}
      <div className={styles.walkieTalkie}>
        <div className={styles.walkieBody}>
          {/* Antenna */}
          <div className={styles.antenna}>
            <div className={styles.antennaLight}></div>
          </div>
          
          {/* Top Badge */}
          <div className={styles.topBadge}>
            <span>SKYLYTICS</span>
          </div>

          {/* Screen */}
          <div className={styles.walkieScreen}>
            <div className={styles.screenInner}>
              {showGreeting ? (
                <div className={styles.greetingText}>
                  <span className={styles.greetingLine}>{greeting}</span>
                  <span className={styles.greetingSubline}>{userName}</span>
                </div>
              ) : isRecording ? (
                <div className={styles.recordingDisplay}>
                  <span className={styles.recordingPulse}></span>
                  <span>Recording...</span>
                </div>
              ) : audioBlob ? (
                <div className={styles.readyDisplay}>
                  <span>✓ Ready to process</span>
                </div>
              ) : (
                <div className={styles.idleDisplay}>
                  <span>Press to talk</span>
                </div>
              )}
            </div>
            <div className={styles.screenReflection}></div>
          </div>

          {/* Main Button */}
          <div className={styles.buttonContainer}>
            <button
              onClick={handleWalkieTalkieClick}
              className={`${styles.walkieButton} ${isRecording ? styles.recording : ''} ${showGreeting ? styles.greeting : ''}`}
            >
              <div className={styles.walkieButtonInner}>
                {showGreeting ? '👋' : isRecording ? '⏹' : '🎤'}
              </div>
              <div className={styles.buttonRing}></div>
            </button>
          </div>

          {/* Speaker Grille */}
          <div className={styles.speakerGrille}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className={styles.grilleLine}></div>
            ))}
          </div>

          {/* Side Buttons */}
          <div className={styles.sideButtons}>
            <div className={styles.sideButton}></div>
            <div className={styles.sideButton}></div>
          </div>
        </div>

        {/* Instructions */}
        <p className={styles.walkieInstruction}>
          {isRecording 
            ? 'Tap to stop recording' 
            : audioBlob 
              ? 'Process or reset recording'
              : 'Tap to start recording'}
        </p>
      </div>

      {/* Action Buttons - Show after recording */}
      {audioBlob && !isRecording && !showGreeting && (
        <div className={styles.controls}>
          <button
            onClick={handleTranscribe}
            disabled={isProcessing}
            className={`${styles.button} ${styles.transcribeButton}`}
          >
            {isProcessing ? 'Processing...' : '✨ Transcribe & Analyze'}
          </button>
          <button
            onClick={resetRecording}
            className={`${styles.button} ${styles.resetButton}`}
          >
            🔄 Reset
          </button>
        </div>
      )}

      {audioUrl && !showGreeting && (
        <div className={styles.audioPreview}>
          <p className={styles.audioLabel}>Audio Preview:</p>
          <audio controls src={audioUrl} className={styles.audioPlayer} />
        </div>
      )}
    </div>
  )
}


