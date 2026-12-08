import { useState } from 'react'
import { exportPng } from '../lib/exportPng.ts'

export default function ExportButton() {
  const [busy, setBusy] = useState(false)

  const onClick = async () => {
    setBusy(true)
    try {
      await exportPng()
    } catch (err) {
      console.error(err)
      alert('Export failed. See the console for details.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="ml-auto rounded bg-blue-600 px-3 py-1 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60"
    >
      {busy ? 'Exporting…' : 'Export PNG'}
    </button>
  )
}
