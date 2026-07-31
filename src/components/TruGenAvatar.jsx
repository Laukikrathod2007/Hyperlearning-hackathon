import { useEffect, useRef, useState } from 'react'

/**
 * TruGen Avatar — animated AI interviewer face.
 * SVG-based: smooth animations, no 3D/WebGL needed.
 * Props:
 *   speaking: boolean — triggers waveform + glow when AI is talking
 *   size: number — pixel size (default 200)
 */
export default function TruGenAvatar({ speaking = false, size = 200 }) {
  const [blinking, setBlinking] = useState(false)
  const [pupilX, setPupilX] = useState(0)
  const [pupilY, setPupilY] = useState(0)
  const blinkTimer = useRef(null)
  const pupilTimer = useRef(null)
  const s = size
  const cx = s / 2
  const cy = s / 2
  const r = s * 0.42

  // Blink every 3-5 seconds
  useEffect(() => {
    const blink = () => {
      setBlinking(true)
      setTimeout(() => setBlinking(false), 150)
      blinkTimer.current = setTimeout(blink, 2500 + Math.random() * 3500)
    }
    blinkTimer.current = setTimeout(blink, 2000)
    return () => clearTimeout(blinkTimer.current)
  }, [])

  // Subtle pupil movement every 2-3 seconds
  useEffect(() => {
    const move = () => {
      setPupilX((Math.random() - 0.5) * 4)
      setPupilY((Math.random() - 0.5) * 3)
      pupilTimer.current = setTimeout(move, 2000 + Math.random() * 2000)
    }
    pupilTimer.current = setTimeout(move, 1500)
    return () => clearTimeout(pupilTimer.current)
  }, [])

  // Waveform bars
  const bars = [0.4, 1, 0.6, 0.85, 0.5, 0.9, 0.35, 1, 0.55, 0.7]

  return (
    <div className="relative" style={{ width: s, height: s }}>
      {/* Glow ring when speaking */}
      {speaking && (
        <div className="absolute inset-0 rounded-full animate-pulse"
          style={{
            background: 'radial-gradient(circle, rgba(99,102,241,0.15) 40%, transparent 70%)',
            transform: 'scale(1.3)',
          }}
        />
      )}
      <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} className="relative z-10">
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#4a4f5e"/>
            <stop offset="100%" stopColor="#1e2128"/>
          </radialGradient>
          <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(99,102,241,0.2)"/>
            <stop offset="100%" stopColor="transparent"/>
          </radialGradient>
          <filter id="softShadow">
            <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="rgba(0,0,0,0.5)"/>
          </filter>
        </defs>

        {/* Head */}
        <circle cx={cx} cy={cy} r={r} fill="url(#faceGrad)" filter="url(#softShadow)"/>

        {/* Subtle face highlight */}
        <ellipse cx={cx - r * 0.15} cy={cy - r * 0.35} rx={r * 0.3} ry={r * 0.25} fill="rgba(255,255,255,0.03)"/>

        {/* Left eye */}
        <g transform={`translate(${cx - r * 0.28}, ${cy - r * 0.1})`}>
          {/* Eye white */}
          <ellipse cx="0" cy="0" rx={r * 0.15} ry={blinking ? 1.5 : r * 0.09} fill="rgba(255,255,255,0.92)" style={{ transition: 'ry 0.1s' }}/>
          {/* Iris */}
          {!blinking && <ellipse cx={pupilX * 0.3} cy={pupilY * 0.3} rx={r * 0.07} ry={r * 0.07} fill="#6366f1" style={{ transition: 'cx 1.5s, cy 1.5s' }}/>}
          {/* Pupil */}
          {!blinking && <ellipse cx={pupilX * 0.35} cy={pupilY * 0.35} rx={r * 0.035} ry={r * 0.035} fill="#1e1b4b"/>}
          {/* Eye highlight */}
          {!blinking && <ellipse cx={-r * 0.03} cy={-r * 0.03} rx={r * 0.02} ry={r * 0.02} fill="white"/>}
        </g>

        {/* Right eye */}
        <g transform={`translate(${cx + r * 0.28}, ${cy - r * 0.1})`}>
          <ellipse cx="0" cy="0" rx={r * 0.15} ry={blinking ? 1.5 : r * 0.09} fill="rgba(255,255,255,0.92)" style={{ transition: 'ry 0.1s' }}/>
          {!blinking && <ellipse cx={pupilX * 0.3} cy={pupilY * 0.3} rx={r * 0.07} ry={r * 0.07} fill="#6366f1" style={{ transition: 'cx 1.5s, cy 1.5s' }}/>}
          {!blinking && <ellipse cx={pupilX * 0.35} cy={pupilY * 0.35} rx={r * 0.035} ry={r * 0.035} fill="#1e1b4b"/>}
          {!blinking && <ellipse cx={-r * 0.03} cy={-r * 0.03} rx={r * 0.02} ry={r * 0.02} fill="white"/>}
        </g>

        {/* Nose (subtle) */}
        <ellipse cx={cx} cy={cy + r * 0.05} rx={r * 0.04} ry={r * 0.03} fill="rgba(255,255,255,0.06)"/>

        {/* Mouth — slight smile */}
        <path
          d={`M ${cx - r * 0.15} ${cy + r * 0.2} Q ${cx} ${cy + r * 0.28} ${cx + r * 0.15} ${cy + r * 0.2}`}
          fill="none"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth={r * 0.025}
          strokeLinecap="round"
        />

        {/* Eyebrows */}
        <line x1={cx - r * 0.35} y1={cy - r * 0.2} x2={cx - r * 0.15} y2={cy - r * 0.22} stroke="rgba(255,255,255,0.15)" strokeWidth={r * 0.025} strokeLinecap="round"/>
        <line x1={cx + r * 0.15} y1={cy - r * 0.22} x2={cx + r * 0.35} y2={cy - r * 0.2} stroke="rgba(255,255,255,0.15)" strokeWidth={r * 0.025} strokeLinecap="round"/>

        {/* Glow circle behind head */}
        <circle cx={cx} cy={cy} r={r * 1.08} fill="none" stroke={speaking ? 'rgba(99,102,241,0.4)' : 'rgba(99,102,241,0.1)'} strokeWidth="2" style={{ transition: 'stroke 0.5s' }}/>
      </svg>

      {/* Waveform bars when speaking */}
      {speaking && (
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex items-end gap-[3px] h-6 z-20">
          {bars.map((h, i) => (
            <div
              key={i}
              className="w-[3px] rounded-full bg-indigo-400"
              style={{
                height: `${h * 14 + 4}px`,
                animation: `waveform ${0.6 + h * 0.3}s ease-in-out ${i * 0.08}s infinite alternate`,
                opacity: 0.6 + h * 0.4,
              }}
            />
          ))}
        </div>
      )}

      <style>{`
        @keyframes waveform {
          0% { transform: scaleY(0.3); }
          100% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  )
}
