import '@testing-library/jest-dom'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Navbar from '../Navbar'
import ErrorBoundary from '../ErrorBoundary'
import SkillVerification from '../SkillVerification'

describe('Navbar', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: 'healthy', service: 'TalentIQ' }),
      })
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders career guidance metadata without falling back to profile', async () => {
    render(
      <Navbar
        activeView="career"
        setActiveView={vi.fn()}
        roleMode="applicant"
        darkMode={false}
      />
    )
    expect(screen.getByText('AI Career Guidance')).toBeInTheDocument()
    expect(screen.getByText('Applicant')).toBeInTheDocument()
    expect(screen.getByText('TalentIQ')).toBeInTheDocument()
    expect(await screen.findByText('API Live')).toBeInTheDocument()
  })

  it('renders skill verification metadata', async () => {
    render(
      <Navbar
        activeView="skills"
        setActiveView={vi.fn()}
        roleMode="applicant"
        darkMode={false}
      />
    )
    expect(screen.getByText('Skill Verification')).toBeInTheDocument()
    expect(await screen.findByText('API Live')).toBeInTheDocument()
  })

  it('calls setActiveView when Home is clicked', async () => {
    const setActiveView = vi.fn()
    render(
      <Navbar
        activeView="recruiter"
        setActiveView={setActiveView}
        roleMode="recruiter"
        darkMode={false}
      />
    )
    expect(await screen.findByText('API Live')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Home'))
    expect(setActiveView).toHaveBeenCalledWith('landing')
  })
})

describe('ErrorBoundary', () => {
  it('renders children when no error is thrown', () => {
    render(
      <ErrorBoundary>
        <div>Healthy child</div>
      </ErrorBoundary>
    )
    expect(screen.getByText('Healthy child')).toBeInTheDocument()
  })

  it('catches child errors and shows fallback UI', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Boom() {
      throw new Error('Test boom')
    }
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    )
    expect(screen.getByText('Module Execution Exception')).toBeInTheDocument()
    expect(screen.getByText(/Test boom/)).toBeInTheDocument()
    spy.mockRestore()
  })
})

describe('SkillVerification', () => {
  it('loads MCQ questions from the API and renders coding workspace', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        skill: 'python',
        count: 1,
        questions: [
          {
            id: 'py-1',
            question: 'Which structure has O(1) lookup?',
            options: ['list', 'set'],
            answer_index: 1,
            explanation: 'Sets use hash tables.',
          },
        ],
      }),
    })
    vi.stubGlobal('fetch', mockFetch)

    render(<SkillVerification darkMode={false} />)
    expect(screen.getByText('Skill Verification Arena')).toBeInTheDocument()
    expect(await screen.findByText(/Which structure has O\(1\) lookup\?/)).toBeInTheDocument()
    expect(screen.getByText('Compile & Test')).toBeInTheDocument()

    vi.unstubAllGlobals()
  })
})
