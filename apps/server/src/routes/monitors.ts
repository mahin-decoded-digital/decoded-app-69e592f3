import { Router } from 'express'
import { db } from '../lib/db.js'

const router = Router()

router.use(async (req, res, next) => {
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
  ;(req as any).user = users[0]
  next()
})

router.get('/', async (req, res) => {
  const userId = String((req as any).user._id)
  const monitors = await db.collection('monitors').find({ userId })
  res.json(monitors)
})

router.post('/', async (req, res) => {
  const userId = String((req as any).user._id)
  const body = req.body as { name?: string; query?: string; platforms?: unknown[]; isActive?: boolean }
  
  const monitor = {
    userId,
    name: String(body.name || ''),
    query: String(body.query || ''),
    platforms: Array.isArray(body.platforms) ? body.platforms : [],
    isActive: Boolean(body.isActive),
    createdAt: new Date().toISOString(),
    alertRules: []
  }
  const id = await db.collection('monitors').insertOne(monitor)
  const created = await db.collection('monitors').findById(id)
  res.status(201).json(created)
})

router.put('/:id', async (req, res) => {
  const id = String(req.params.id)
  const body = req.body as { name?: string; query?: string; platforms?: unknown[]; isActive?: boolean }
  
  const updates: Record<string, unknown> = {}
  if (body.name !== undefined) updates.name = String(body.name)
  if (body.query !== undefined) updates.query = String(body.query)
  if (body.platforms !== undefined) updates.platforms = Array.isArray(body.platforms) ? body.platforms : []
  if (body.isActive !== undefined) updates.isActive = Boolean(body.isActive)
  
  const ok = await db.collection('monitors').updateOne(id, updates)
  if (!ok) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  const updated = await db.collection('monitors').findById(id)
  res.json(updated)
})

router.delete('/:id', async (req, res) => {
  const id = String(req.params.id)
  const ok = await db.collection('monitors').deleteOne(id)
  if (!ok) {
    res.status(404).json({ error: 'Not found' })
    return
  }
  res.json({ success: true })
})

router.post('/:id/alerts', async (req, res) => {
  const monitorId = String(req.params.id)
  const monitor = await db.collection('monitors').findById(monitorId)
  if (!monitor) {
    res.status(404).json({ error: 'Monitor not found' })
    return
  }
  
  const body = req.body as { type?: string; threshold?: number; frequency?: string; channels?: unknown[] }
  const rule = {
    id: 'rule_' + Date.now(),
    monitorId,
    type: String(body.type || ''),
    threshold: Number(body.threshold || 0),
    frequency: String(body.frequency || ''),
    channels: Array.isArray(body.channels) ? body.channels : []
  }
  
  const alertRules = Array.isArray(monitor.alertRules) ? [...monitor.alertRules, rule] : [rule]
  await db.collection('monitors').updateOne(monitorId, { alertRules })
  
  const updatedMonitor = await db.collection('monitors').findById(monitorId)
  res.json(updatedMonitor)
})

router.delete('/:id/alerts/:ruleId', async (req, res) => {
  const monitorId = String(req.params.id)
  const ruleId = String(req.params.ruleId)
  
  const monitor = await db.collection('monitors').findById(monitorId)
  if (!monitor) {
    res.status(404).json({ error: 'Monitor not found' })
    return
  }
  
  const alertRules = Array.isArray(monitor.alertRules) 
    ? monitor.alertRules.filter((r: any) => String(r.id) !== ruleId) 
    : []
  await db.collection('monitors').updateOne(monitorId, { alertRules })
  
  const updatedMonitor = await db.collection('monitors').findById(monitorId)
  res.json(updatedMonitor)
})

export default router