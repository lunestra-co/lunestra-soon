import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, User, Diamond, ArrowRight, CheckCircle } from 'lucide-react'
import axios from 'axios'

const App = () => {
  const [formData, setFormData] = useState({ name: '', email: '' })
  const [status, setStatus] = useState('idle') // idle, loading, success, error
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('loading')
    
    try {
      // Assuming server runs on localhost:5000
      const response = await axios.post('/api/signup', formData)
      if (response.status === 200) {
        setStatus('success')
        setFormData({ name: '', email: '' })
      }
    } catch (err) {
      console.error(err)
      setStatus('error')
      setErrorMsg(err.response?.data?.message || 'Something went wrong. Please try again.')
    }
  }

  return (
    <div className="page-wrapper">
      {/* Background Layers */}
      <div 
        className="bg-layer"
        style={{ backgroundImage: 'url("/bg.png")' }}
      >
        <div className="bg-overlay"></div>
        <div className="bg-gradient"></div>
      </div>

      {/* Main Content Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="content-card"
      >
        <div className="gold-corner"></div>

        {/* Brand Identity */}
        <div className="brand-header">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="brand-logo-wrapper"
            style={{ marginBottom: '2rem' }}
          >
            <img 
              src="/Logo Alone Final.png" 
              alt="Lunestra & Co. Logo" 
              style={{ height: '80px', width: 'auto' }} 
            />
          </motion.div>
          
          <h1 className="brand-title">LUNESTRA & CO.</h1>
          <p className="brand-slogan">the gift of true brilliance</p>
          <div className="divider"></div>
          <p className="quote-text">
            "True brilliance is found in the intersection of legacy and modern craft."
          </p>
        </div>

        <AnimatePresence mode="wait">
          {status === 'success' ? (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="success-container"
            >
              <CheckCircle size={64} className="success-icon" strokeWidth={1} />
              <h2 className="form-title serif">Welcome to the Inner Circle</h2>
              <p className="form-description">
                Thank you for joining us. A confirmation email with your 15% discount code has been sent to your inbox.
              </p>
              <button 
                onClick={() => setStatus('idle')}
                className="back-btn"
              >
                Back to invitation
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="form-section"
            >
              <p className="form-description">
                Sign up early and get <span className="highlight">15% OFF</span> your first purchase when we launch our digital flagship boutique.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input
                    required
                    type="text"
                    placeholder="FULL NAME"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                
                <div className="input-wrapper">
                  <Mail size={18} className="input-icon" />
                  <input
                    required
                    type="email"
                    placeholder="EMAIL ADDRESS"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <button
                  disabled={status === 'loading'}
                  className="submit-btn"
                >
                  {status === 'loading' ? 'BECOMING PART OF THE JOURNEY...' : (
                    <>
                      INVITE ME <ArrowRight size={16} />
                    </>
                  )}
                </button>

                {status === 'error' && (
                  <p className="error-msg">{errorMsg}</p>
                )}
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="footer-info">
          Handcrafted Jewelry & Fine Gems <br />
          COMING SOON
        </div>
      </motion.div>

      {/* Side Decorative Elements */}
      <div className="luxury-frame"></div>
      <div className="side-text left">COLLECTORS EDITION // 2026</div>
      <div className="side-text right">THE ART OF BRILLIANCE</div>
    </div>
  )
}

export default App
