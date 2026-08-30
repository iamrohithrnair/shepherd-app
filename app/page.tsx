'use client'

import { useEffect, useState } from 'react'

type Agent = { id: string; name: string; role: string; state: 'running' | 'waiting' | 'ready'; x: number; y: number; color: string; detail: string }
type DemoCue = { chapter: string; title: string; body: string }
type DemoStage = { state: Agent['state']; detail: string; notice: string; cue: DemoCue }

const initialAgents: Agent[] = [
  { id: 'atlas', name: 'Atlas', role: 'Lead agent', state: 'running', x: 49, y: 42, color: '#a78bfa', detail: 'Synthesizing the launch brief' },
  { id: 'scout', name: 'Scout', role: 'Research', state: 'running', x: 27, y: 23, color: '#22d3ee', detail: 'Mapping competitive signals' },
  { id: 'forge', name: 'Forge', role: 'Builder', state: 'running', x: 25, y: 70, color: '#fbbf24', detail: 'Writing the prototype' },
  { id: 'quill', name: 'Quill', role: 'Copy', state: 'ready', x: 75, y: 21, color: '#fb7185', detail: 'Launch story complete' },
  { id: 'verify', name: 'Verify', role: 'QA', state: 'waiting', x: 76, y: 72, color: '#4ade80', detail: 'Waiting for a build artifact' },
]

const events = ['Atlas assigned Scout a market map', 'Forge provisioned a TypeScript workspace', 'Quill finished the launch narrative', 'Verify is waiting for the preview build']
const demoStages: DemoStage[] = [
  { state: 'waiting', detail: 'Mission accepted · checkout repair', notice: 'mission brief received', cue: { chapter: '01 / 06', title: 'Give the work a clear owner.', body: 'A single plain-English brief becomes a focused, isolated task.' } },
  { state: 'waiting', detail: 'Daytona workspace ready · dependencies isolated', notice: 'workspace provisioned', cue: { chapter: '02 / 06', title: 'Deploy without touching your machine.', body: 'Each agent receives its own disposable cloud workspace.' } },
  { state: 'running', detail: 'Running npm test · express delivery is overcharged', notice: 'failing test found', cue: { chapter: '03 / 06', title: 'See the blocker, not just a terminal.', body: 'The agent finds a concrete failing test and makes its work visible.' } },
  { state: 'running', detail: 'Tracing checkoutTotal · standard and express shipping overlap', notice: 'root cause identified', cue: { chapter: '04 / 06', title: 'Follow the reasoning path.', body: 'The topology shows attention flowing toward the active workspace.' } },
  { state: 'running', detail: 'Updating the delivery calculation with one safe change', notice: 'smallest safe fix in progress', cue: { chapter: '05 / 06', title: 'Keep the change small and provable.', body: 'The agent fixes the cause, then validates the result.' } },
  { state: 'ready', detail: 'npm test ✓ · 2 tests passed', notice: 'checkout repair complete', cue: { chapter: '06 / 06', title: 'Return with evidence.', body: 'The workspace is ready, the test passes, and the team can move on.' } },
]

export default function Home() {
  const [agents, setAgents] = useState(initialAgents)
  const [selected, setSelected] = useState('atlas')
  const [provider, setProvider] = useState<'codex' | 'claude'>('codex')
  const [prompt, setPrompt] = useState('Run the tests, fix the checkout bug with the smallest safe change, run the tests again, and summarize the fix.')
  const [deploying, setDeploying] = useState(false)
  const [message, setMessage] = useState('All systems flowing')
  const [cue, setCue] = useState<DemoCue | null>(null)
  const active = agents.find((agent) => agent.id === selected) ?? agents[0]

  function playDemo(startAt = 0) {
    const demo: Agent = { id: 'demo-codex', name: 'Demo Codex', role: 'Checkout repair', state: 'waiting', x: 55, y: 79, color: '#60a5fa', detail: 'Provisioning an isolated workspace' }
    setAgents((current) => [...current.filter((agent) => agent.id !== demo.id), demo])
    setSelected(demo.id)
    const initial = Math.min(Math.floor(startAt / 20_000), demoStages.length - 1)
    const progress = (stage: DemoStage) => {
      setAgents((current) => current.map((agent) => agent.id === demo.id ? { ...agent, state: stage.state, detail: stage.detail } : agent))
      setMessage(`Guided demo · ${stage.notice}`)
      setCue(stage.cue)
    }
    progress(demoStages[initial])
    demoStages.slice(initial + 1).forEach((stage, index) => window.setTimeout(() => progress(stage), (index + 1) * 20_000))
  }

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('demo')) return
    fetch('/api/agents').then((response) => response.ok ? response.json() : []).then((live) => {
      if (!Array.isArray(live) || !live.length) return
      setAgents((current) => [...current, ...live.map((agent, index) => ({
        id: agent.id, name: agent.name, role: `${agent.provider} workspace`, state: (agent.state === 'started' ? 'running' : 'waiting') as Agent['state'],
        x: 61 + index * 7, y: 59 + index * 8, color: '#60a5fa', detail: `Daytona sandbox ${agent.id.slice(0, 8)}`,
      }))])
    }).catch(() => undefined)
  }, [])

  useEffect(() => {
    const chapter = Number(new URLSearchParams(window.location.search).get('demo'))
    if (chapter) window.setTimeout(() => playDemo((Math.min(chapter, 6) - 1) * 20_000), 700)
  }, [])

  async function deploy() {
    setDeploying(true)
    setMessage('Provisioning a fresh Daytona sandbox…')
    try {
      const response = await fetch('/api/deploy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider, prompt }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      const name = data.name ?? `Agent ${data.id.slice(0, 6)}`
      const agent: Agent = { id: data.id, name, role: `${provider} workspace`, state: 'running', x: 55, y: 79, color: '#60a5fa', detail: `Live Daytona sandbox ${data.id.slice(0, 8)}` }
      setAgents((current) => [...current, agent])
      setSelected(agent.id)
      setMessage(`${provider === 'codex' ? 'Codex' : 'Claude Code'} is running in a fresh sandbox`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Deployment failed')
    } finally { setDeploying(false) }
  }

  return <main>
    <header className="topbar">
      <a className="brand" href="#"><span>✦</span> shephered</a>
      <div className="mission"><i /> <span>Mission control</span><b>Project: launch-day</b></div>
      <label className="provider"><span>agent</span><select value={provider} onChange={(event) => setProvider(event.target.value as 'codex' | 'claude')}><option value="codex">Codex</option><option value="claude">Claude Code</option></select></label>
      <button className="demo" onClick={() => playDemo()}>Play 2 min demo</button>
      <button className="deploy" onClick={deploy} disabled={deploying}>{deploying ? 'Deploying…' : 'Deploy agent'} <span>↗</span></button>
    </header>

    <section className="dashboard">
      <aside className="sidebar">
        <div className="eyebrow">YOUR FLOCK <span>{agents.length}</span></div>
        <div className="agent-list">{agents.map((agent) => <button key={agent.id} className={`agent-row ${selected === agent.id ? 'selected' : ''}`} onClick={() => setSelected(agent.id)}>
          <span className="avatar" style={{ '--agent': agent.color } as React.CSSProperties}>{agent.name.slice(0, 1)}</span><span><strong>{agent.name}</strong><small>{agent.role}</small></span><i className={`status ${agent.state}`} />
        </button>)}</div>
        <div className="sidebar-foot"><span className="signal" /> Daytona connected <small>live API</small></div>
      </aside>

      <section className="constellation" aria-label="Agent topology">
        <div className="constellation-head"><div><p className="eyebrow">LIVE TOPOLOGY</p><h1>One thought, many hands.</h1><label className="brief"><span>WHAT SHOULD THIS AGENT DO?</span><textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} maxLength={4000} aria-label="Agent mission brief" /><small>This exact brief is sent to the new isolated workspace.</small></label></div><div className="health"><span>●</span> {agents.filter((agent) => agent.state === 'running').length} agents active</div></div>
        <div className="orbit orbit-a" /><div className="orbit orbit-b" /><div className="grid-glow" />
        <svg className="threads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="49" y1="42" x2="27" y2="23"/><line x1="49" y1="42" x2="25" y2="70"/><line x1="49" y1="42" x2="75" y2="21"/><line x1="49" y1="42" x2="76" y2="72"/></svg>
        {agents.map((agent, index) => <button key={agent.id} onClick={() => setSelected(agent.id)} className={`node ${selected === agent.id ? 'focus' : ''}`} style={{ left: `${agent.x}%`, top: `${agent.y}%`, '--agent': agent.color, '--delay': `${index * 0.38}s` } as React.CSSProperties}><span className="node-core" /><b>{agent.name}</b><small>{agent.role}</small></button>)}
        {cue && <aside className="demo-cue" key={cue.chapter}><span>GUIDED DEMO · {cue.chapter}</span><strong>{cue.title}</strong><p>{cue.body}</p><i /></aside>}
        <p className="caption">Agents branch from the lead, work independently, then return evidence — every workspace is an isolated Daytona sandbox.</p>
      </section>

      <aside className="inspector">
        <div className="inspect-title"><span className="eyebrow">AGENT PULSE</span><button aria-label="Close inspector">×</button></div>
        <div className="agent-hero"><span className="avatar large" style={{ '--agent': active.color } as React.CSSProperties}>{active.name.slice(0, 1)}</span><div><h2>{active.name}</h2><p>{active.role} <i className={`status ${active.state}`} /> {active.state}</p></div></div>
        <div className="work-card"><span>NOW WORKING ON</span><p>{active.detail}</p><div className="progress"><i /></div></div>
        <div className="metrics"><div><b>12m</b><span>runtime</span></div><div><b>3</b><span>hand-offs</span></div><div><b>96%</b><span>context</span></div></div>
        <div className="timeline"><p className="eyebrow">ACTIVITY</p>{events.map((event, index) => <div key={event}><i style={{ background: index === 3 ? '#fbbf24' : '#6ee7b7' }} /><span>{event}</span><time>{index + 1}m</time></div>)}</div>
        <button className="open-workspace">Open workspace <span>↗</span></button>
      </aside>
    </section>
    <footer><span className="signal" /> {message}<span> · Sandboxes are isolated, disposable, and ready in seconds.</span></footer>
  </main>
}
