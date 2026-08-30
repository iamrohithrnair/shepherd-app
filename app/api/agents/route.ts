import { Daytona } from '@daytona/sdk'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function GET() {
  if (!process.env.DAYTONA_API_KEY) return NextResponse.json([])
  try {
    const daytona = new Daytona()
    const agents = []
    for await (const sandbox of daytona.list({ labels: { app: 'shephered' } })) {
      agents.push({ id: sandbox.id, name: sandbox.name, provider: sandbox.labels.agent ?? 'agent', state: sandbox.state ?? 'starting' })
    }
    return NextResponse.json(agents)
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not list agents.' }, { status: 500 })
  }
}
