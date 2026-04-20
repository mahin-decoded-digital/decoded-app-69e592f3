import { Router } from 'express'
import { db } from '../lib/db.js'

const router = Router()

const mockData = [
  {
    id: 't1',
    title: 'New AI Models breaking benchmarks',
    summary: 'Several new open-source models have recently topped the leaderboards...',
    source: 'news',
    url: '#',
    timestamp: new Date().toISOString(),
    score: 95,
    volume: 15400,
    keywords: ['AI', 'open-source', 'benchmarks'],
    history: [1000, 2000, 5000, 8000, 12000, 14000, 15400],
  },
  {
    id: 't2',
    title: 'React 19 RC Features',
    summary: 'The new release candidate for React 19 is out with compiler enhancements.',
    source: 'twitter',
    url: '#',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    score: 88,
    volume: 8200,
    keywords: ['React', 'JavaScript', 'frontend'],
    history: [500, 1000, 1500, 3000, 5000, 7500, 8200],
  },
  {
    id: 't3',
    title: 'Remote work trends stabilizing',
    summary: 'Companies are settling into hybrid routines as fully remote declines slightly.',
    source: 'linkedin',
    url: '#',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    score: 72,
    volume: 4100,
    keywords: ['remote work', 'hybrid', 'office'],
    history: [4000, 4200, 4100, 4300, 4000, 4050, 4100],
  },
  {
    id: 't4',
    title: 'React 19 RC Features discussed',
    summary: 'Discussions around the new React 19 release candidate.',
    source: 'hacker_news',
    url: '#',
    timestamp: new Date(Date.now() - 4000000).toISOString(),
    score: 85,
    volume: 3000,
    keywords: ['React', 'JavaScript'],
    history: [100, 500, 1000, 2000, 2500, 2800, 3000],
  },
  {
    id: 't5',
    title: 'Sustainable Energy Breakthroughs',
    summary: 'New battery technology promises double the capacity.',
    source: 'reddit',
    url: '#',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    score: 92,
    volume: 12000,
    keywords: ['energy', 'battery', 'tech'],
    history: [1000, 1500, 3000, 6000, 9000, 11000, 12000],
  }
]

async function seedTrends() {
  const existing = await db.collection('trends').find()
  if (existing.length === 0) {
    for (const t of mockData) {
      await db.collection('trends').insertOne(t)
    }
  }
}
seedTrends().catch(console.error)

router.get('/', async (req, res) => {
  const query = req.query as { q?: string; platforms?: string }
  let all = await db.collection('trends').find()
  
  if (query.q) {
    const qStr = String(query.q).toLowerCase()
    all = all.filter((t: any) => 
      String(t.title || '').toLowerCase().includes(qStr) ||
      String(t.summary || '').toLowerCase().includes(qStr) ||
      (Array.isArray(t.keywords) && t.keywords.some((k: unknown) => String(k).toLowerCase().includes(qStr)))
    )
  }
  
  if (query.platforms) {
    const platforms = String(query.platforms).split(',')
    all = all.filter((t: any) => platforms.includes(String(t.source)))
  }
  
  res.json(all)
})

router.get('/ideas', async (req, res) => {
  const all = await db.collection('trends').find()
  const sorted = all.sort((a: any, b: any) => Number(b.score) - Number(a.score)).slice(0, 3)
  res.json(sorted)
})

export default router