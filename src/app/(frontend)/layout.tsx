import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { SmoothScroll } from '@/components/SmoothScroll'
import { getPayloadClient } from '@/lib/payload'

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

const NAV = [
  ['/', 'SIDDHI Nepal'],
  ['/work', 'Work'],
  ['/publications', 'Publications'],
  ['/news', 'News'],
  ['/team', 'Team'],
]

export default async function FrontendLayout({ children }: { children: React.ReactNode }) {
  // Every published page created under "Pages" in the admin gets a nav link,
  // after the fixed sections, oldest first. A page whose slug matches a fixed
  // section (e.g. "news") is skipped — that URL already belongs to the section.
  const payload = await getPayloadClient()
  const pages = await payload.find({
    collection: 'pages',
    where: { _status: { equals: 'published' } },
    sort: 'createdAt',
    limit: 0,
    select: { title: true, slug: true },
  })
  const nav = [
    ...NAV,
    ...pages.docs
      .map((page) => [`/${page.slug}`, page.title])
      .filter(([href]) => !NAV.some(([fixed]) => fixed === href)),
  ]

  return (
    <html lang="en" className={`${archivo.variable} ${newsreader.variable} ${ibmPlexMono.variable}`}>
      <body>
        <SmoothScroll />
        <nav className="site-nav" aria-label="Main">
          {nav.map(([href, label]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        {children}
      </body>
    </html>
  )
}
