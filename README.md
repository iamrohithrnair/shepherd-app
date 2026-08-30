# Shephered

Shephered is a small control room for a flock of coding agents. It gives a lead agent a visual topology, individual activity state, and one-click Daytona sandbox deployment.

## The demo

The included **launch-day** mission shows five agents splitting a product launch: research, build, copy, and verification return work to a lead. Click any node to inspect it. **Deploy agent** creates a real isolated Daytona sandbox, starts a durable background session, installs the selected coding CLI, and gives it the launch task.

Every launch also includes a tiny checkout bug challenge in `workspace/`: `npm test` initially fails because express delivery is charged alongside standard delivery. The agent is asked to make the smallest safe fix and prove it with the test suite.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Add `DAYTONA_API_KEY` to `.env.local`; `DAYTONA_API_URL` and `DAYTONA_TARGET` are optional for non-default Daytona deployments. Add `OPENAI_API_KEY` to launch Codex or `ANTHROPIC_API_KEY` to launch Claude Code. These values are server-only and must never be committed.

## What is deliberately minimal

- No database: Daytona is the authority for live sandboxes and sessions.
- No copied terminal runtime: each agent gets a managed background session in its own sandbox.
- Two small API routes: one launches an agent and one lists the live flock.

## Verify

```bash
npm run build
```

The project uses Next.js 16.3, React 19, and the official Daytona TypeScript SDK.
