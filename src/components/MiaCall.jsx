import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import './mia-call.css'

export default function MiaCall({ onDismiss }) {
  const dialog = useRef(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const panel = dialog.current
    panel.showModal()
    let active = true
    const timer = setTimeout(() => setStatus('timeout'), 12000)
    customElements.whenDefined('anam-agent').then(() => {
      if (!active) return
      clearTimeout(timer)
      setStatus('ready')
    })
    return () => {
      active = false
      clearTimeout(timer)
      panel.close()
    }
  }, [])

  return createPortal(
    <dialog ref={dialog} className="mia-call" aria-label="Video interview with Mia"
      onCancel={onDismiss}>
      <button type="button" className="mia-close" aria-label="Leave interview" onClick={onDismiss}>
        <X size={21} />
      </button>
      {status === 'ready' ? (
        <anam-agent agent-id="3e6a1867-f6d1-4513-a7d7-efcc2d99845f"
          api-base-url="https://lab.anam.ai" layout="inline"></anam-agent>
      ) : (
        <p role="status">{status === 'loading' ? 'Loading Mia…' :
          'Mia could not load. Check your connection and reload the page.'}</p>
      )}
    </dialog>,
    document.body,
  )
}
