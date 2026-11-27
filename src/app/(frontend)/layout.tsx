import type { Metadata } from 'next'
import React from 'react'

import { SmoothScroll } from '@/components/SmoothScroll'

import { archivo, ibmPlexMono, newsreader } from './fonts'
import './globals.css'

// ponytail: time-based backstop, admin edits can take ~60s to show. The
// revalidatePath hooks only flag pages stale in the memory of the process
// that handled the save; Hostinger recycles/duplicates that process, so the
// flag gets lost and the build-time HTML was served for a year. Also covers
// collections with no hook (team, partners, focus areas, media). Upgrade
// path if instant matters: a shared Next cacheHandler.
export const revalidate = 60

export const metadata: Metadata = {
  title: 'SIDDHI Nepal',
  description:
    'SIDDHI Nepal — public health research and implementation NGO based in Kathmandu.',
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${newsreader.variable} ${ibmPlexMono.variable}`}>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  )
}
