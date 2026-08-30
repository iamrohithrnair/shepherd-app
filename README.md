# Shephered

Shephered is a small control room for a flock of coding agents. It gives a lead agent a visual topology, individual activity state, and one-click Daytona sandbox deployment.

## The demo

The included **launch-day** mission shows five agents splitting a product launch: research, build, copy, and verification return work to a lead. Click any node to inspect it. **Deploy agent** adds an agent immediately in demo mode; with Daytona credentials it creates a real isolated sandbox and runs an online check inside it.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The UI works without credentials. To make deployment live, add `DAYTONA_API_KEY` to `.env.local`; `DAYTONA_API_URL` and `DAYTONA_TARGET` are optional for non-default Daytona deployments.

## What is deliberately minimal

- No database: the display state lives in the browser; Daytona is the authority for a real deployed sandbox.
- No agent runtime or model wrapper: this is a fast control surface for isolated workspaces.
- One API route creates the sandbox, labels it, sets a 30-minute auto-stop, and verifies the shell is reachable.

## Verify

```bash
npm run build
```

The project uses Next.js 16.3, React 19, and the official Daytona TypeScript SDK.
