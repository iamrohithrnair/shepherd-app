import { Daytona } from '@daytona/sdk'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST() {
  if (!process.env.DAYTONA_API_KEY) {
    return NextResponse.json({ demo: true, id: `demo-${Date.now().toString(36)}` })
  }

  try {
    const daytona = new Daytona()
    const sandbox = await daytona.create({
      language: 'typescript',
      name: `shephered-${Date.now().toString(36)}`,
      labels: { app: 'shephered', role: 'agent' },
      autoStopInterval: 30,
    })
    await sandbox.process.executeCommand('echo "Shephered agent online"')
    return NextResponse.json({ id: sandbox.id, demo: false })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Daytona could not create the sandbox.' }, { status: 500 })
  }
}
