'use client'
import dynamic from 'next/dynamic'

// ThunderID DevTools: view the SDK's configuration, and change its theme and language, during
// development. The check is on the import itself, so a production build has no DevTools code.
const Devtools = process.env.NODE_ENV === 'development'
  ? dynamic(() => import('@thunderid/devtools/nextjs').then(({ ThunderIDDevtools }) => ThunderIDDevtools))
  : () => null

export default Devtools
