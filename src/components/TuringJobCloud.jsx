import { useJobs } from './records'
import MotionCanvas from './MotionCanvas'
import { atlas } from './exhibits'
import { useState } from 'react'

import { ArrowLeft, ArrowRight } from 'lucide-react'

const examples = [
  {
    id: 'turing-1',
    title: 'Lead GenAI & LLM Systems Engineer',
    company: 'TalentIQ Enterprise Core',
    location: 'Bangalore, India (Hybrid)',
    rate: '₹32,00,000 / yr (₹32 LPA)',
    match: '96.4% AI Match',
    skills: ['Python', 'PyTorch', 'FastAPI', 'Ray', 'Triton'],
    desc: 'Architect high-throughput LLM serving infrastructure, vLLM acceleration, and synthetic dataset schematics.',
  },
  {
    id: 'turing-2',
    title: 'Senior Full Stack Engineer (React + Node.js)',
    company: 'FinTech AI Labs',
    location: 'Mumbai, India (Remote)',
    rate: '₹28,00,000 / yr (₹28 LPA)',
    match: '94.2% AI Match',
    skills: ['React 19', 'Node.js', 'TailwindCSS', 'TypeScript', 'PostgreSQL'],
    desc: 'Build high-performance web applications with glassmorphic design, real-time WebSocket telemetry, and REST microservices.',
  },
  {
    id: 'turing-3',
    title: 'Backend Engineer (Python / FastAPI / Kafka)',
    company: 'CloudScale Infrastructure',
    location: 'Pune, India (Hybrid)',
    rate: '₹22,00,000 / yr (₹22 LPA)',
    match: '92.8% AI Match',
    skills: ['Python', 'FastAPI', 'Apache Kafka', 'Redis', 'Docker'],
    desc: 'Develop asynchronous event-driven microservices, Kafka stream producers, and distributed Redis caches.',
  },
  {
    id: 'turing-4',
    title: 'DevOps & Kubernetes Cloud Specialist',
    company: 'TalentIQ Global Compute',
    location: 'Hyderabad, India (Remote)',
    rate: '₹26,00,000 / yr (₹26 LPA)',
    match: '90.5% AI Match',
    skills: ['Kubernetes', 'Terraform', 'AWS', 'Docker', 'Prometheus'],
    desc: 'Manage auto-scaling EKS Kubernetes clusters, Terraform IaC infrastructure manifests, and CI/CD pipelines.',
  },
]

export default function TuringJobCloud({ onEnter }) {
  const { roles } = useJobs()
  const TURING_ROLES = roles.length
    ? roles.map((r) => ({ ...r, rate: r.salary, skills: r.tags, match: r.mode }))
    : examples
  const [position, select] = useState(0)
  const index = position % TURING_ROLES.length
  const role = TURING_ROLES[index]
  const shared = role.skills.filter((skill) =>
    TURING_ROLES.some((r) => r !== role && r.skills.includes(skill)),
  )
  return (
    <div className="cloud">
      <div className="flex-line between">
        <h1 className="display">Job cloud.</h1>
        <button className="subtle" onClick={() => onEnter('mercor')}>
          <ArrowLeft size={16} />
          Job board
        </button>
      </div>
      <p>
        {roles.length ? 'Compare published roles.' : 'Compare sample roles.'} Shared skills are underlined.
      </p>
      <div className="cloud-grid">
        <div className="cloud-choice">
          {TURING_ROLES.map((item, i) => (
            <button key={item.id} aria-pressed={i === index} onClick={() => select(i)}>
              <span className="mono">0{i + 1}</span>
              <span>{item.company}</span>
              <ArrowRight size={17} />
            </button>
          ))}
        </div>
        <section key={role.id} className="cloud-detail">
          <MotionCanvas
            create={atlas}
            label="Next company"
            onSelect={() => select((index + 1) % TURING_ROLES.length)}
            value={{ index }}
          />
          <span className="mono">
            {role.match} · {roles.length ? 'Published' : 'Example'}
          </span>
          <h2 className="subhead">{role.title}</h2>
          <b>{role.rate}</b>
          <p>{role.location}</p>
          <p>{role.desc}</p>
          <div className="flex-line">
            {role.skills.map((s) => (
              <span key={s} className={shared.includes(s) ? 'shared' : ''}>
                {s}
              </span>
            ))}
          </div>
          <button className="action" onClick={() => onEnter('mercor', roles.length ? role.id : undefined)}>
            {roles.length ? 'View role' : 'Explore published roles'} ↗
          </button>
        </section>
      </div>
      <button className="sample-link" onClick={() => onEnter('tracker')}>
        View applications ↗
      </button>
    </div>
  )
}
