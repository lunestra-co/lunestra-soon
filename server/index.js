import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import { Resend } from 'resend'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 5000
const DATABASE_URL = process.env.DATABASE_URL
const RESEND_API_KEY = process.env.LUNESTRA_EMAIL_API_KEY
const EMAIL_FROM = process.env.LUNESTRA_EMAIL_FROM || 'onboarding@resend.dev'

if (!RESEND_API_KEY) {
  console.error('\n❌ ERROR: LUNESTRA_EMAIL_API_KEY is missing in your .env file.\n')
}

const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null

// MongoDB Schema
const signupSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  couponCode: { type: String, required: true },
  signupDate: { type: Date, default: Date.now }
})

const Signup = mongoose.model('Signup', signupSchema)

// Utility: Generate a random luxury coupon code
const generateLuxuryCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let result = 'LUN-'
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// MongoDB Connection
if (DATABASE_URL) {
  mongoose.connect(DATABASE_URL)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => console.error('MongoDB connection error:', err))
} else {
  console.warn('DATABASE_URL not found in environment variables. Database features will not work.')
}

// API Routes
app.post('/api/signup', async (req, res) => {
  const { name, email } = req.body

  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required.' })
  }

  try {
    const uniqueCoupon = generateLuxuryCode()

    // 1. Save to MongoDB
    if (DATABASE_URL) {
      await Signup.findOneAndUpdate(
        { email },
        { name, email, couponCode: uniqueCoupon },
        { upsert: true, new: true }
      )
    }

    // 2. Send email via Resend
    if (resend) {
      console.log(`Attempting to send luxury welcome email with code ${uniqueCoupon} to: ${email}...`)
      const { data, error } = await resend.emails.send({
        from: `Lunestra & Co. <${EMAIL_FROM}>`,
        to: [email],
        subject: 'Welcome to the Brilliance of Lunestra & Co.',
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300..700;1,300..700&family=Urbanist:ital,wght@0,100..900;1,100..900&display=swap');
              </style>
            </head>
            <body style="margin: 0; padding: 0; background-color: #FAF8F2;">
              <div style="font-family: 'Urbanist', Helvetica, Arial, sans-serif; max-width: 600px; margin: 40px auto; background-color: #FAF8F2; border: 1px solid rgba(212, 175, 55, 0.2); padding: 80px 50px;">
                
                <!-- Logo Section -->
                <div style="text-align: center; margin-bottom: 60px;">
                  <h1 style="font-family: 'Cormorant Garamond', Georgia, serif; color: #0A1D4D; font-size: 34px; letter-spacing: 8px; text-transform: uppercase; margin: 0; font-weight: 400;">LUNESTRA & CO.</h1>
                  <p style="font-family: 'Urbanist', Arial, sans-serif; color: #D4AF37; text-transform: uppercase; font-size: 10px; letter-spacing: 6px; margin-top: 15px; font-weight: 300;">the gift of true brilliance</p>
                </div>
                
                <!-- Divider -->
                <div style="width: 60px; height: 1px; background-color: rgba(212, 175, 55, 0.3); margin: 0 auto 50px auto;"></div>
                
                <!-- Content Section -->
                <div style="color: #1A1A1A; line-height: 1.9; text-align: center;">
                  <p style="font-family: 'Cormorant Garamond', Georgia, serif; font-size: 22px; color: #0A1D4D; margin-bottom: 30px; font-weight: 400; font-style: italic;">Welcome to the Inner Circle,</p>
                  
                  <p style="font-family: 'Urbanist', Arial, sans-serif; font-size: 15px; margin-bottom: 25px; font-weight: 300; letter-spacing: 0.5px; color: #1A1A1A;">
                    Dear ${name}, it is our absolute pleasure to welcome you to the burgeoning legacy of Lunestra & Co.
                  </p>
                  
                  <p style="font-family: 'Urbanist', Arial, sans-serif; font-size: 14px; color: #4A4A4A; margin-bottom: 50px; font-weight: 300; letter-spacing: 0.5px; line-height: 2;">
                    By joining us early, you have secured your place among a curated group of collectors who value the rare, the refined, and the truly brilliant.
                  </p>
                  
                  <!-- Brand Quote Section -->
                  <p style="font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 16px; color: #0A1D4D; margin: 50px 0; padding: 0 40px; line-height: 1.6;">
                    "True brilliance is found in the intersection of legacy and modern craft."
                  </p>
                  
                  <!-- Offer Card -->
                  <div style="background-color: #0A1D4D; padding: 50px 20px; text-align: center; margin: 50px 0;">
                    <p style="font-family: 'Urbanist', Arial, sans-serif; color: #FAF8F2; font-size: 11px; text-transform: uppercase; letter-spacing: 4px; margin-bottom: 20px; font-weight: 300;">Your Private Acquisition Benefit</p>
                    <h2 style="font-family: 'Cormorant Garamond', Georgia, serif; color: #D4AF37; font-size: 40px; margin: 0; letter-spacing: 5px; font-weight: 400;">15% OFF</h2>
                    <p style="font-family: 'Urbanist', Arial, sans-serif; color: #FAF8F2; font-size: 10px; text-transform: uppercase; letter-spacing: 3px; margin-top: 20px; font-weight: 300;">PROMOTIONAL CODE: <span style="color: #D4AF37; font-weight: 600; font-size: 14px;">${uniqueCoupon}</span></p>
                  </div>
                  
                </div>
                
                <!-- Footer -->
                <div style="border-top: 1px solid rgba(212, 175, 55, 0.1); margin-top: 60px; padding-top: 30px; text-align: center;">
                  <p style="font-family: 'Urbanist', Arial, sans-serif; font-size: 9px; color: #999; text-transform: uppercase; letter-spacing: 3px; line-height: 2.5; font-weight: 300;">
                    LUNESTRA & CO. <br/>
                    ESTD 2026. Handcrafted Jewelry & Fine Gems. <br/>
                    PRIVATE RELEASE ONLY.
                  </p>
                </div>
              </div>
              </div>
            </body>
          </html>
        `
      })

      if (error) {
        console.error('❌ Resend Delivery Error:', error)
        return res.status(500).json({ message: 'Error sending confirmation email. Please check domain verification on Resend.' })
      }
      
      console.log('✅ Email sent successfully:', data)
    }

    res.status(200).json({ message: 'Signup successful!' })
  } catch (err) {
    console.error('Signup error:', err)
    res.status(500).json({ message: 'Internal server error. Please try again.' })
  }
})

export default app

if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
  })
}
