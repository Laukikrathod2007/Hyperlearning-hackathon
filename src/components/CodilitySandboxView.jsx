import MotionCanvas from './MotionCanvas'
import { lattice } from './exhibits'
import { request } from './records'
import { ACTIVE_UID, useProfile } from '../context/ProfileContext'
import { useState } from 'react'
import { Play, Copy, RotateCcw } from 'lucide-react'
import { useTab } from './workspace'

const SAMPLE_PYTEST = `def enqueue(queue, task):
    queue.append(task)
    return "QUEUED"

tasks = []
assert enqueue(tasks, "inference") == "QUEUED"
assert len(tasks) == 1
print(tasks)
`

export default function CodilitySandboxView({ onEnter, roleId: jobId }) {
  const [code, setCode] = useTab('practice', SAMPLE_PYTEST)
  const [status, setStatus] = useState('idle')
  const [copied, copy] = useState('')
  const [output, setOutput] = useState('')
  const { refreshVerifications } = useProfile()
  async function execute() {
    if (status === 'running') return
    setStatus('running')
    try {
      const data = await request('skill/execute', {
        language: 'python3',
        code,
        user_id: ACTIVE_UID,
        job_id: jobId,
      })
      setOutput([data.stdout, data.stderr, 'Exit ' + data.exit_code].filter(Boolean).join('\n'))
      setStatus('done')
      refreshVerifications()
    } catch (e) {
      setOutput(e.message)
      setStatus('error')
    }
  }
  function change(text) {
    setCode(text)
    setStatus('idle')
    copy('')
  }
  return (
    <div className="lab">
      <div className="flex-line between">
        <div>
          <p className="mono">PYTHON 3</p>
          <h1 className="subhead">Background tasks</h1>
        </div>
        <button className="action" disabled={status === 'running'} onClick={execute}>
          <Play size={16} /> {status === 'running' ? 'Loading…' : 'Run Python'}
        </button>
      </div>
      <div className="lab-grid">
        <div>
          <div className="flex-line between">
            <code>tasks.py</code>
            <div className="flex-line">
              <button
                aria-label="Copy code"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(code)
                    copy('Copied')
                  } catch {
                    copy('Copy unavailable')
                  }
                }}
              >
                <Copy size={16} />
                {copied}
              </button>
              <button aria-label="Reset code" onClick={() => change(SAMPLE_PYTEST)}>
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
          <textarea
            wrap="off"
            spellCheck={false}
            aria-label="Python code"
            readOnly={status === 'running'}
            value={code}
            onChange={(e) => change(e.target.value)}
          />
        </div>
        <section>
          <MotionCanvas
            create={lattice}
            label="Run Python"
            onSelect={status === 'running' ? undefined : execute}
            value={{ status, length: code.length }}
          />
          <h2>Test console</h2>
          <p>Run the current editor contents in the assessment sandbox.</p>
          <pre role="status" className="console-output whitespace-pre-wrap break-all">
            {status === 'idle' ? '$ _' : status === 'running' ? 'Running…' : output}
          </pre>
          <button className="action" onClick={() => onEnter('skills', jobId)}>
            Open skill verification ↗
          </button>
        </section>
      </div>
    </div>
  )
}
