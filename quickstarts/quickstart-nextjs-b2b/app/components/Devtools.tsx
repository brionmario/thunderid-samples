'use client'

import dynamic from 'next/dynamic'

// ThunderID DevTools: change the theme and language, and view the rest of the SDK's configuration.
// A production build drops the import, so the panel is only there during development.
const Devtools =
  process.env.NODE_ENV === 'development'
    ? dynamic(() => import('@thunderid/devtools/nextjs').then((module) => module.ThunderIDDevtools), { ssr: false })
    : () => null

export default Devtools
