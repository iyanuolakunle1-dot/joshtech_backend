import { Router } from 'express'
import { supabase } from '../lib/supabaseClient.js'

const router = Router()

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

router.post('/', async (req, res) => {
  const { name, email, message } = req.body || {}

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are all required.' })
  }
  if (typeof email !== 'string' || !emailRegex.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' })
  }
  if (message.length > 5000) {
    return res.status(400).json({ error: 'Message is too long.' })
  }

  const entry = {
    name: String(name).slice(0, 200),
    email: String(email).slice(0, 200),
    message: String(message).slice(0, 5000),
    created_at: new Date().toISOString(),
  }

  try {
    if (supabase) {
      const { error } = await supabase.from('contact_messages').insert(entry)
      if (error) throw error
    } else {
      // No database configured yet — log so the message isn't lost during dev.
      console.log('New contact message:', entry)
    }

    return res.status(200).json({ success: true })
  } catch (err) {
    console.error('Failed to save contact message:', err.message)
    return res.status(500).json({ error: 'Something went wrong. Please try again shortly.' })
  }
})

export default router
