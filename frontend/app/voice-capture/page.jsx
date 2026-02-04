'use client'

import { useState } from 'react'
import VoiceRecorder from './VoiceRecorder'
import AIAnalysisResult from './AIAnalysisResult'
import styles from './page.module.css'

export default function VoiceCapturePage() {
  const [transcription, setTranscription] = useState(null)
  const [aiAnalysis, setAiAnalysis] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleTranscription = async (data) => {
    if (!data) {
      setTranscription(null)
      setAiAnalysis(null)
      setIsAnalyzing(false)
      return
    }

    // Check for errors
    if (data.error) {
      console.error('Transcription error:', data.error)
      setTranscription(null)
      setAiAnalysis(null)
      setIsAnalyzing(false)
      return
    }

    setTranscription(data)

    if (data) {
      // Use AI Analysis from backend response
      setIsAnalyzing(true)
      try {
        // Use the analysis from the backend response (already processed by AI)
        console.log('Backend response:', data)
        console.log('Analysis from backend:', data.analysis)
        
        const analysis = data.analysis || generateMockAnalysis(data.transcription)
        console.log('Final analysis:', analysis)
        console.log('Airline specifications:', analysis.airlineSpecifications)
        console.log('Theme-Airline map:', analysis.themeAirlineMap)
        setAiAnalysis(analysis)

        // Save to LocalStorage for Insights History
        const now = new Date()

        // Get current user
        const userStr = localStorage.getItem('user')
        const user = userStr ? JSON.parse(userStr) : null
        const userEmail = user ? user.email : 'guest'
        const userName = user ? user.name : 'Guest'
        const userCountry = user ? user.country : 'India'

        // Get all airlines and themes from the analysis
        const specAirlines = analysis.airlineSpecifications?.map(a => a.airline) || []
        const allAirlinesFromAnalysis = analysis.allAirlines || []
        const dataAirline = data.airline ? [data.airline] : []
        
        // Use the first non-empty array, or default to ['Unknown Airline']
        let airlines = specAirlines.length > 0 ? specAirlines :
                       allAirlinesFromAnalysis.length > 0 ? allAirlinesFromAnalysis :
                       dataAirline.length > 0 ? dataAirline : ['Unknown Airline']
        airlines = [...new Set(airlines)]
        
        const themes = [...new Set(analysis.themes || (data.theme ? [data.theme] : ['General']))]
        
        // Create ONE record per transcript with all airlines and themes
        const newRecord = {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          userId: userEmail,
          userName: userName,
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: now.toISOString().split('T')[0],
          // Store arrays for multiple airlines and themes
          airlines: airlines,
          themes: themes,
          // Keep first values for backward compatibility and display
          airline: airlines[0] || 'Unknown Airline',
          theme: themes[0] || 'General',
          country: userCountry,
          signal: analysis.sentiment?.overall || 'Neutral',
          summary: analysis.summary,
          transcript: data.transcription,
          // Store airline specifications for detailed view
          airlineSpecifications: analysis.airlineSpecifications || [],
          themeAirlineMap: analysis.themeAirlineMap || {}
        }

      try {
        const existingHistory = JSON.parse(localStorage.getItem('recording_history') || '[]')
        const updatedHistory = [newRecord, ...existingHistory]
        localStorage.setItem('recording_history', JSON.stringify(updatedHistory))
        console.log(`Saved 1 record with airlines:`, airlines, 'and themes:', themes)
      } catch (error) {
        console.error('Error saving to history:', error)
      }
    } catch (error) {
      console.error('Error during AI analysis:', error)
      setAiAnalysis(null)
    } finally {
      setIsAnalyzing(false)
    }
    }
  }

  const handleRecordingState = (recording) => {
    setIsRecording(recording)
  }

  // Mock AI Analysis Generator (replace with actual AI API)
  const generateMockAnalysis = (text) => {
    return {
      summary: `AI-generated intelligence summary based on the voice capture. The analysis detected market signals related to general aviation intelligence. Key patterns identified suggest significant market movements in the coming weeks.`,

      keywords: [
        'fleet expansion',
        'pilot shortage',
        'market growth',
        'operational efficiency',
        'regulatory compliance'
      ].slice(0, 3 + Math.floor(Math.random() * 3)),

      themes: [
        'Hiring / Firing',
        'Market Competition',
        'Pilot Training Demand'
      ].slice(0, 1 + Math.floor(Math.random() * 2)),

      marketSignals: [
        { signal: 'Increased pilot demand indicators', strength: 'Strong', trend: 'up' },
        { signal: 'Fleet expansion announcements expected', strength: 'Moderate', trend: 'up' },
        { signal: 'Training capacity constraints', strength: 'Moderate', trend: 'stable' }
      ],

      sentiment: {
        overall: 'Positive',
        score: 0.72,
        breakdown: {
          positive: 65,
          neutral: 25,
          negative: 10
        }
      },

      confidenceScore: 0.85,

      predictiveProbabilities: [
        { event: 'Hiring surge in Q1', probability: 78 },
        { event: 'New aircraft orders', probability: 65 },
        { event: 'Regulatory changes', probability: 42 }
      ],

      airlineSpecifications: [
        { airline: 'Indigo', relevance: 'High', signals: ['Expansion', 'Hiring'] },
        { airline: 'Air India', relevance: 'Medium', signals: ['Fleet upgrade'] },
        { airline: 'SpiceJet', relevance: 'Low', signals: ['Operational'] }
      ],

      timestamp: new Date().toISOString(),
      originalTheme: null
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>


        {/* Voice Recorder */}
        <div className={styles.recorderSection}>
          <h2 className={styles.sectionTitle}>
            <span className={styles.sectionIcon}>🎤</span>
            Record Audio
          </h2>
          <VoiceRecorder
            onTranscription={handleTranscription}
            onRecordingState={handleRecordingState}
          />
        </div>

        {/* Transcription Preview */}
        {transcription && (
          <div className={styles.transcriptionSection}>
            <h2 className={styles.sectionTitle}>
              <span className={styles.sectionIcon}>📝</span>
              Transcription
            </h2>
            <div className={styles.transcriptionBox}>
              <p>
                {(() => {
                  const text = transcription.transcription || ''
                  const keywords = aiAnalysis?.keywords || []
                  if (!keywords || keywords.length === 0) return text
                  
                  // Sort keywords by length (longer first) to avoid partial matches
                  const sortedKeywords = [...keywords].sort((a, b) => b.length - a.length)
                  
                  // Create regex pattern
                  const pattern = new RegExp(
                    `\\b(${sortedKeywords.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
                    'gi'
                  )
                  
                  const parts = []
                  let lastIndex = 0
                  let match
                  
                  while ((match = pattern.exec(text)) !== null) {
                    if (match.index > lastIndex) {
                      parts.push(text.substring(lastIndex, match.index))
                    }
                    parts.push(
                      <mark key={match.index} style={{
                        background: 'rgba(255, 107, 53, 0.15)',
                        color: '#FF6B35',
                        padding: '2px 6px',
                        borderRadius: '6px',
                        fontWeight: '600',
                        border: '1px solid rgba(255, 107, 53, 0.3)'
                      }}>
                        {match[0]}
                      </mark>
                    )
                    lastIndex = pattern.lastIndex
                  }
                  
                  if (lastIndex < text.length) {
                    parts.push(text.substring(lastIndex))
                  }
                  
                  return parts.length > 0 ? parts : text
                })()}
              </p>
            </div>
          </div>
        )}

        {/* AI Analysis Loading */}
        {(isAnalyzing || (transcription && !aiAnalysis)) && (
          <div className={styles.analyzingSection}>
            <div className={styles.analyzingCard}>
              <div className={styles.analyzingSpinner}></div>
              <h3>Processing with AI...</h3>
              <p>Transcribing audio and extracting intelligence signals, keywords, and market predictions</p>
            </div>
          </div>
        )}

        {/* AI Analysis Result */}
        {aiAnalysis && !isAnalyzing && (
          <AIAnalysisResult analysis={aiAnalysis} />
        )}
      </div>
    </div>
  )
}
