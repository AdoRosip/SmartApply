import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SmartApply - AI CV Tailoring',
  description: 'Automatically tailor your CV and Cover Letter to job descriptions',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
