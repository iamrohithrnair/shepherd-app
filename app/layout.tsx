import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Shephered — agent deployment control',
  description: 'Deploy and observe autonomous workspaces on Daytona.',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>
}
