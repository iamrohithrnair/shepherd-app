import { Daytona } from '@daytona/sdk'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

const runners = {
  codex: { install: '@openai/codex', command: 'codex exec --full-auto "$AGENT_PROMPT"', credential: 'OPENAI_API_KEY' },
  claude: { install: '@anthropic-ai/claude-code', command: 'claude -p --dangerously-skip-permissions "$AGENT_PROMPT"', credential: 'ANTHROPIC_API_KEY' },
} as const

type Runner = keyof typeof runners

export async function POST(request: Request) {
  const { provider = 'codex', prompt = 'Review this workspace and report the next concrete step.' } = await request.json().catch(() => ({}))
  if (!(provider in runners)) return NextResponse.json({ error: 'Choose Codex or Claude Code.' }, { status: 400 })
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 4_000) return NextResponse.json({ error: 'Provide a prompt under 4,000 characters.' }, { status: 400 })
  if (!process.env.DAYTONA_API_KEY) return NextResponse.json({ error: 'Add DAYTONA_API_KEY to .env.local.' }, { status: 503 })

  const runner = runners[provider as Runner]
  const credential = process.env[runner.credential]
  if (!credential) return NextResponse.json({ error: `Add ${runner.credential} to .env.local to launch ${provider}.` }, { status: 422 })

  try {
    const daytona = new Daytona()
    const sandbox = await daytona.create({
      language: 'typescript', name: `shephered-${provider}-${Date.now().toString(36)}`,
      labels: { app: 'shephered', agent: provider }, autoStopInterval: 30,
      envVars: { [runner.credential]: credential, AGENT_PROMPT: prompt.trim() },
    })
    const sessionId = `agent-${sandbox.id.slice(0, 8)}`
    await sandbox.process.createSession(sessionId)
    const task = await sandbox.process.executeSessionCommand(sessionId, {
      command: `npm install -g ${runner.install} && ${runner.command}`,
      runAsync: true,
    })
    return NextResponse.json({ id: sandbox.id, name: sandbox.name, provider, sessionId, commandId: task.cmdId })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Daytona could not start the agent.' }, { status: 500 })
  }
}
