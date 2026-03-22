'use client'

import { useEffect, useState, useTransition } from 'react'
import { supabase, type Resource, type Tag } from '@/lib/supabase'

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  design:  { bg: '#2d1b69', text: '#a78bfa' },
  product: { bg: '#1a3a1a', text: '#4ade80' },
  tech:    { bg: '#1a2e4a', text: '#60a5fa' },
  career:  { bg: '#3a1a1a', text: '#f87171' },
  general: { bg: '#2a2a1a', text: '#facc15' },
}

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

const TAGS: Tag[] = ['design', 'product', 'tech', 'career', 'general']

export default function Home() {
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ title: '', url: '', tag: 'general' as Tag, submitted_by: '' })
  const [submitError, setSubmitError] = useState('')
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    fetchResources()
  }, [])

  async function fetchResources() {
    setLoading(true)
    const { data, error } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setResources(data ?? [])
    setLoading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError('')

    if (!form.title.trim() || !form.url.trim() || !form.submitted_by.trim()) {
      setSubmitError('Please fill in all fields.')
      return
    }

    let url = form.url.trim()
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url

    startTransition(async () => {
      const { data, error } = await supabase
        .from('resources')
        .insert([{ title: form.title.trim(), url, tag: form.tag, submitted_by: form.submitted_by.trim() }])
        .select()
        .single()

      if (error) {
        setSubmitError(error.message)
        return
      }

      setResources(prev => [data, ...prev])
      setForm({ title: '', url: '', tag: 'general', submitted_by: '' })
    })
  }

  return (
    <main style={{ maxWidth: 680, margin: '0 auto', padding: '48px 16px' }}>
      {/* Header */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#e2e2f0', margin: 0 }}>
          Resource Drop
        </h1>
        <p style={{ color: '#6b6b8a', marginTop: 6, fontSize: 15, margin: '6px 0 0' }}>
          Share useful links with your team
        </p>
      </div>

      {/* Submit Form */}
      <form
        onSubmit={handleSubmit}
        style={{
          background: '#13131a',
          border: '1px solid #1e1e2e',
          borderRadius: 12,
          padding: 24,
          marginBottom: 40,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <label style={labelStyle}>Title</label>
            <input
              style={inputStyle}
              type="text"
              placeholder="React Docs"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
          </div>
          <div>
            <label style={labelStyle}>URL</label>
            <input
              style={inputStyle}
              type="text"
              placeholder="https://react.dev"
              value={form.url}
              onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div>
            <label style={labelStyle}>Tag</label>
            <select
              style={{ ...inputStyle, cursor: 'pointer' }}
              value={form.tag}
              onChange={e => setForm(f => ({ ...f, tag: e.target.value as Tag }))}
            >
              {TAGS.map(t => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Your Name</label>
            <input
              style={inputStyle}
              type="text"
              placeholder="Alex"
              value={form.submitted_by}
              onChange={e => setForm(f => ({ ...f, submitted_by: e.target.value }))}
            />
          </div>
        </div>

        {submitError && (
          <p style={{ color: '#f87171', fontSize: 13, margin: 0 }}>{submitError}</p>
        )}

        <button
          type="submit"
          disabled={isPending}
          style={{
            background: isPending ? '#2a2a3a' : '#6d4aff',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '10px 20px',
            fontSize: 14,
            fontWeight: 600,
            cursor: isPending ? 'not-allowed' : 'pointer',
            alignSelf: 'flex-start',
            transition: 'background 0.15s',
          }}
        >
          {isPending ? 'Dropping...' : 'Drop Resource'}
        </button>
      </form>

      {/* Feed */}
      {loading ? (
        <p style={{ color: '#6b6b8a', textAlign: 'center' }}>Loading...</p>
      ) : error ? (
        <p style={{ color: '#f87171', textAlign: 'center' }}>{error}</p>
      ) : resources.length === 0 ? (
        <p style={{ color: '#6b6b8a', textAlign: 'center' }}>No resources yet. Drop the first one!</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {resources.map(r => {
            const tag = TAG_COLORS[r.tag] ?? TAG_COLORS.general
            return (
              <div
                key={r.id}
                style={{
                  background: '#13131a',
                  border: '1px solid #1e1e2e',
                  borderRadius: 10,
                  padding: '16px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: '#e2e2f0',
                      fontWeight: 600,
                      fontSize: 15,
                      textDecoration: 'none',
                      flex: 1,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#a78bfa')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#e2e2f0')}
                  >
                    {r.title}
                  </a>
                  <span
                    style={{
                      background: tag.bg,
                      color: tag.text,
                      fontSize: 11,
                      fontWeight: 600,
                      padding: '3px 8px',
                      borderRadius: 99,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      flexShrink: 0,
                    }}
                  >
                    {r.tag}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ color: '#6b6b8a', fontSize: 13 }}>by {r.submitted_by}</span>
                  <span style={{ color: '#3a3a5a', fontSize: 13 }}>·</span>
                  <span style={{ color: '#6b6b8a', fontSize: 13 }}>{relativeTime(r.created_at)}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: '#6b6b8a',
  marginBottom: 6,
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#0a0a0f',
  border: '1px solid #1e1e2e',
  borderRadius: 8,
  padding: '9px 12px',
  color: '#e2e2f0',
  fontSize: 14,
  outline: 'none',
}
