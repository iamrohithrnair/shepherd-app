import { Daytona } from '@daytona/sdk'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

const runners = {
  codex: { command: 'cd workspace && npx --yes --package @openai/codex codex exec --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox', credential: 'OPENAI_API_KEY' },
  claude: { command: 'cd workspace && npx --yes --package @anthropic-ai/claude-code claude -p --dangerously-skip-permissions', credential: 'ANTHROPIC_API_KEY' },
} as const

const demoWorkspace = `mkdir -p workspace && printf '%s\\n' '{"scripts":{"test":"node --test"}}' > workspace/package.json && printf '%s\\n' "export function checkoutTotal(items, express) {" "  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)" "  const standardShipping = subtotal >= 75 ? 0 : 8" "  return subtotal + standardShipping + (express ? 18 : 0)" "}" > workspace/checkout.js && printf '%s\\n' "import test from 'node:test'" "import assert from 'node:assert/strict'" "import { checkoutTotal } from './checkout.js'" "" "test('express shipping replaces standard shipping', () => {" "  assert.equal(checkoutTotal([{ price: 20, quantity: 2 }], true), 58)" "})" "" "test('large orders have free standard shipping', () => {" "  assert.equal(checkoutTotal([{ price: 80, quantity: 1 }], false), 80)" "})" > workspace/checkout.test.js`

type Runner = keyof typeof runners

export async function POST(request: Request) {
  const { provider = 'codex', prompt = 'In this workspace, run the tests, fix the checkout bug with the smallest safe change, run the tests again, and summarize the fix.' } = await request.json().catch(() => ({}))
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
    await sandbox.process.executeCommand(demoWorkspace)
    const encodedPrompt = Buffer.from(prompt.trim()).toString('base64')
    const task = await sandbox.process.executeCommand(
      `cd workspace && nohup ${runner.command} "$(printf %s ${encodedPrompt} | base64 -d)" > agent.log 2>&1 < /dev/null & echo $!`,
      undefined,
      { [runner.credential]: credential },
    )
    return NextResponse.json({ id: sandbox.id, name: sandbox.name, provider, processId: task.result?.trim() })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Daytona could not start the agent.' }, { status: 500 })
  }
}
