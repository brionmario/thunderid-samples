'use client'
import { useState } from 'react'

export default function CopyButton({ value, label }: { value?: string | null; label: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value ?? '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // The Clipboard API is unavailable, for example in an insecure context.
    }
  }

  return (
    <button
      type="button"
      className="btn btn-secondary btn--small"
      aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
      onClick={() => { void handleCopy() }}
      disabled={!value}
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}
