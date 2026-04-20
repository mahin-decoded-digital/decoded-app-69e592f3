import { Router } from 'express'
import { db } from '../lib/db'

type Doc = {
  _id: string
  email: string
  name: string
  token?: string
  preferences?: Record<string, unknown>
}

const router = Router()

function generateToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

router.post('/login', async (req, res) => {
  const body = req.body as { email?: string; name?: string }
  if (!body.email) {
    res.status(400).json({ error: 'Email required' })
    return
  }
  
  const email = String(body.email)
  const users = await db.collection('users').find({ email })
  let user = users[0]
  
  if (!user) {
    const token = generateToken()
    const newUser = {
      email,
      name: body.name ? String(body.name) : email.split('@')[0],
      token,
      preferences: { emailAlerts: true, pushAlerts: false, theme: 'light' }
    }
    const id = await db.collection('users').insertOne(newUser)
    user = await db.collection('users').findById(id) as Doc
  } else {
    const token = generateToken()
    await db.collection('users').updateOne(user._id, { token })
    user.token = token
  }
  
  if (!user) {
    res.status(500).json({ error: 'User not found after insertion' })
    return
  }

  res.json({ user, token: user.token })
})

router.post('/signup', async (req, res) => {
  const body = req.body as { email?: string; name?: string }
  if (!body.email || !body.name) {
    res.status(400).json({ error: 'Email and name required' })
    return
  }
  
  const email = String(body.email)
  const users = await db.collection('users').find({ email })
  if (users[0]) {
    const user = users[0]
    const token = generateToken()
    await db.collection('users').updateOne(user._id, { token })
    res.json({ user: { ...user, token }, token })
    return
  }
  
  const token = generateToken()
  const newUser = {
    email,
    name: String(body.name),
    token,
    preferences: { emailAlerts: true, pushAlerts: false, theme: 'light' }
  }
  const id = await db.collection('users').insertOne(newUser)
  const user = await db.collection('users').findById(id) as Doc
  
  res.status(201).json({ user, token })
})

router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.replace('Bearer ', '').trim()
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  
  const users = await db.collection('users').find({ token })
  if (!users[0]) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  
  res.json({ user: users[0] })
})

router.put('/preferences', async (req, res) => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.replace('Bearer ', '').trim()
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  
  const users = await db.collection('users').find({ token })
  if (!users[0]) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  
  const user = users[0]
  const body = req.body as { preferences?: Record<string, unknown> }
  
  const updatedPreferences = { ...user.preferences, ...(body.preferences || {}) }
  await db.collection('users').updateOne(user._id, { preferences: updatedPreferences })
  
  const updatedUser = await db.collection('users').findById(user._id) as Doc
  res.json({ user: updatedUser })
})

export default router