import { useState, type FormEvent, type ReactNode } from 'react'

import {
  BrainCircuit,
  ArrowRight,
  ArrowLeft,
  Check,
  FileText,
  Search,
  Sparkles,
  ShieldCheck,
  Layers3,
  FileSearch,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  MessageSquareText,
  UploadCloud,
  Menu,
  X,
  Globe,
  Code2,
} from 'lucide-react'

import Workspace from './Workspace'
import './App.css'

type Page =
  | 'intro'
  | 'login'
  | 'signup'
  | 'forgot'
  | 'workspace'

type Slide = {
  label: string
  title: ReactNode
  text: string
  icon: typeof BrainCircuit
  points: string[]
  kind: 'brain' | 'files' | 'answers'
}

const slides: Slide[] = [
  {
    label: 'YOUR PERSONAL KNOWLEDGE SPACE',
    title: (
      <>
        Stop searching.
        <br />
        <span>Start understanding.</span>
      </>
    ),
    text: 'Your documents have answers. Ask questions in plain English and find the information that matters—without searching through every file.',
    icon: BrainCircuit,
    points: [
      'Keep your documents in one workspace',
      'Ask questions in your own words',
      'Find information that matters',
    ],
    kind: 'brain',
  },
  {
    label: 'FROM FILES TO FINDABLE KNOWLEDGE',
    title: (
      <>
        Your documents.
        <br />
        <span>Finally connected.</span>
      </>
    ),
    text: 'Bring your PDFs into one place. Knowledge AI prepares their content so you can discover relevant passages by meaning, not just keywords.',
    icon: Layers3,
    points: [
      'Upload your existing PDFs',
      'Prepare text for semantic search',
      'Find relevant passages by meaning',
    ],
    kind: 'files',
  },
  {
    label: 'ANSWERS WITH CONTEXT',
    title: (
      <>
        Ask better questions.
        <br />
        <span>See the evidence.</span>
      </>
    ),
    text: 'Ask a question, explore relevant passages, and trace answers back to your source documents. Your information stays easier to understand and verify.',
    icon: FileSearch,
    points: [
      'Ask follow-up questions',
      'Explore relevant source passages',
      'Verify details in your documents',
    ],
    kind: 'answers',
  },
]

function Brand() {
  return (
    <button
      className="brand"
      type="button"
      onClick={() => window.dispatchEvent(new Event('knowledge-home'))}
      aria-label="Knowledge AI home"
    >
      <span className="brand-icon">
        <BrainCircuit size={23} />
      </span>

      <span className="brand-name">
        knowledge<span>ai</span>
      </span>

      <span className="brand-tag">EARLY ACCESS</span>
    </button>
  )
}

function Illustration({ kind }: { kind: Slide['kind'] }) {
  return (
    <div className={`illustration illustration-${kind}`}>
      <div className="art-grid" />
      <div className="art-orb" />

      {kind === 'brain' && (
        <>
          <div className="art-label">
            <Sparkles size={14} />
            YOUR KNOWLEDGE, CONNECTED
          </div>

          <div className="art-doc doc-a">
            <FileText size={28} />
            <small>RESEARCH.PDF</small>
          </div>

          <div className="art-doc doc-b">
            <BookOpen size={28} />
            <small>YOUR NOTES</small>
          </div>

          <div className="art-brain">
            <BrainCircuit size={112} strokeWidth={1.5} />
          </div>

          <div className="art-ring" />

          <div className="floating-chip chip-search">
            <Search size={15} />
            Semantic search
          </div>

          <div className="floating-chip chip-connected">
            <CheckCircle2 size={15} />
            Knowledge connected
          </div>
        </>
      )}

      {kind === 'files' && (
        <>
          <div className="pdf-illustration">
            <FileText size={57} />
            <b>PDF</b>
            <small>YOUR DOCUMENT</small>
          </div>

          <div className="index-card">
            <strong>
              <Layers3 size={17} />
              Knowledge pipeline
            </strong>

            {[
              'Extract text',
              'Split into passages',
              'Create embeddings',
              'Index for search',
            ].map((item, index) => (
              <div className="index-row" key={item}>
                <span>
                  {index < 3 ? <Check size={13} /> : '04'}
                </span>

                {item}

                <small>{index < 3 ? 'READY' : 'NEXT'}</small>
              </div>
            ))}

            <div className="meter">
              <span />
            </div>
          </div>

          <div className="art-label">
            <Search size={14} />
            SEARCH BY MEANING
          </div>
        </>
      )}

      {kind === 'answers' && (
        <>
          <div className="question-bubble">
            <small>YOUR QUESTION</small>
            <b>What are the key ideas in my documents?</b>
          </div>

          <div className="answer-card">
            <div className="answer-heading">
              <BrainCircuit size={23} />

              <div>
                <b>Knowledge AI</b>
                <small>Answer with retrieved context</small>
              </div>

              <span>WITH CONTEXT</span>
            </div>

            <p>
              I found relevant passages in your knowledge base. Explore the
              source documents to check the details behind an answer.
            </p>

            <div className="source">
              <FileText size={20} />

              <div>
                <b>Research_Notes.pdf</b>
                <small>Relevant passage</small>
              </div>

              <ArrowRight size={15} />
            </div>

            <div className="source">
              <FileText size={20} />

              <div>
                <b>Project_Guide.pdf</b>
                <small>Relevant passage</small>
              </div>

              <ArrowRight size={15} />
            </div>
          </div>

          <div className="art-label">
            <ShieldCheck size={14} />
            EXPLORE YOUR SOURCES
          </div>
        </>
      )}
    </div>
  )
}

function Intro({ go }: { go: (page: Page) => void }) {
  const [step, setStep] = useState(0)
  const [mobileMenu, setMobileMenu] = useState(false)

  const slide = slides[step]
  const Icon = slide.icon

  return (
    <main className="app-shell">
      <header className="topbar">
        <Brand />

        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={mobileMenu ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileMenu((current) => !current)}
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={mobileMenu ? 'nav-open' : ''}>
          <span className="nav-caption">
            YOUR DOCUMENTS. YOUR KNOWLEDGE.
          </span>

          <button
            className="quiet"
            type="button"
            onClick={() => go('login')}
          >
            Sign in
          </button>

          <button
            className="small-primary"
            type="button"
            onClick={() => go('signup')}
          >
            Get started <ArrowRight size={15} />
          </button>
        </nav>
      </header>

      <section className="intro-layout" key={step}>
        <div className="intro-copy">
          <div className="step-caption">
            <span>0{step + 1}</span> / 03 <i /> {slide.label}
          </div>

          <div
            className="progress"
            aria-label={`Onboarding step ${step + 1} of 3`}
          >
            {slides.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-label={`Go to screen ${index + 1}`}
                aria-current={index === step ? 'step' : undefined}
                onClick={() => setStep(index)}
                className={index <= step ? 'filled' : ''}
              />
            ))}
          </div>

          <h1>{slide.title}</h1>
          <p className="lead">{slide.text}</p>

          <div className="benefit-list">
            {slide.points.map((point) => (
              <div key={point}>
                <span>
                  <Icon size={17} />
                </span>

                <p>{point}</p>

                <Check size={15} className="benefit-check" />
              </div>
            ))}
          </div>

          <div className="intro-bottom">
            <span className="subtle">
              <Sparkles size={15} />
              Built for learning, research, and everyday work.
            </span>

            <div className="intro-buttons">
              <button
                className="quiet back-button"
                type="button"
                disabled={step === 0}
                onClick={() =>
                  setStep((current) => Math.max(0, current - 1))
                }
              >
                <ArrowLeft size={16} />
                Back
              </button>

              <button
                className="primary"
                type="button"
                onClick={() => {
                  if (step < slides.length - 1) {
                    setStep((current) => current + 1)
                  } else {
                    go('signup')
                  }
                }}
              >
                {step === 2 ? 'Create your account' : 'Continue'}
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>

        <div className="visual-frame">
          <div className="visual-meta">
            <span>
              <i /> KNOWLEDGE ENGINE
            </span>

            <span>0{step + 1} / 03</span>
          </div>

          <Illustration kind={slide.kind} />

          <div className="visual-foot">
            <span />

            {
              [
                'One workspace. Your knowledge, together.',
                'From documents to searchable knowledge.',
                'Useful answers. Sources you can explore.',
              ][step]
            }

            <Sparkles size={15} />
          </div>
        </div>
      </section>

      <footer>
        <span>© 2026 Knowledge AI · Your knowledge, made useful.</span>
        <span>BUILT FOR DISCOVERY · MADE TO BE USEFUL</span>
      </footer>
    </main>
  )
}

function Auth({
  page,
  go,
}: {
  page: 'login' | 'signup' | 'forgot'
  go: (page: Page) => void
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const login = page === 'login'
  const signup = page === 'signup'
  const forgot = page === 'forgot'

  const title = login ? (
    <>
      Welcome back.
      <br />
      <span>Your knowledge awaits.</span>
    </>
  ) : signup ? (
    <>
      Make room for
      <br />
      <span>better thinking.</span>
    </>
  ) : (
    <>
      Reset your
      <br />
      <span>password.</span>
    </>
  )

  const description = login
    ? 'Sign in to pick up where you left off. Your documents and ideas are ready when you are.'
    : signup
      ? 'Create your personal knowledge space. Upload documents, ask questions, and find useful answers.'
      : 'Enter the email address associated with your account to start recovering access.'

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setError('')
    setMessage('')

    if (signup && name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (!forgot && password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    if (forgot) {
      setMessage(
        'Your email is valid. Password recovery requires a connected authentication API.',
      )
      return
    }

    // Clear messages and navigate to the workspace preview.
    // This is demo navigation, not real credential verification.
    setError('')
    setMessage('')
    go('workspace')
  }

  function showSocialMessage(provider: 'Google' | 'GitHub') {
    setError('')
    setMessage(
      `${provider} sign-in is a UI placeholder. Provider authentication is not connected yet.`,
    )
  }

  return (
    <main className="auth-shell">
      <header className="topbar">
        <Brand />

        <button
          className="quiet return-link"
          type="button"
          onClick={() => go('intro')}
        >
          <ArrowLeft size={15} />
          Back to introduction
        </button>
      </header>

      <section className="auth-layout">
        <div className="auth-form-panel">
          <div className="eyebrow">
            <span />

            {login
              ? 'YOUR WORKSPACE IS WAITING'
              : signup
                ? 'START WITH YOUR KNOWLEDGE'
                : 'ACCOUNT RECOVERY'}
          </div>

          <h1>{title}</h1>

          <p className="lead auth-description">{description}</p>

          {!forgot && (
            <div className="auth-tabs">
              <button
                type="button"
                className={login ? 'active' : ''}
                onClick={() => {
                  setError('')
                  setMessage('')
                  go('login')
                }}
              >
                Sign in
              </button>

              <button
                type="button"
                className={signup ? 'active' : ''}
                onClick={() => {
                  setError('')
                  setMessage('')
                  go('signup')
                }}
              >
                Create account
              </button>
            </div>
          )}

          <form className="auth-form" onSubmit={submit} noValidate>
            {signup && (
              <>
                <label htmlFor="name">Full name</label>

                <div className="field">
                  <BrainCircuit size={17} />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />
                </div>
              </>
            )}

            <label htmlFor="email">Email address</label>

            <div className="field">
              <Mail size={17} />

              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
              />
            </div>

            {!forgot && (
              <>
                <div className="password-label">
                  <label htmlFor="password">Password</label>

                  {login && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('')
                        setMessage('')
                        go('forgot')
                      }}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>

                <div className="field">
                  <LockKeyhole size={17} />

                  <input
                    id="password"
                    name="password"
                    type={visible ? 'text' : 'password'}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={
                      signup
                        ? 'Create a password (8+ characters)'
                        : 'Enter your password'
                    }
                    autoComplete={
                      signup ? 'new-password' : 'current-password'
                    }
                  />

                  <button
                    type="button"
                    className="eye"
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    onClick={() => setVisible((current) => !current)}
                  >
                    {visible ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>

                {signup && (
                  <small className="hint">
                    <CheckCircle2 size={14} />
                    Use at least 8 characters.
                  </small>
                )}
              </>
            )}

            {error && (
              <div className="notice error" role="alert">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            {message && (
              <div className="notice success" role="status">
                <CheckCircle2 size={16} />
                {message}
              </div>
            )}

            <button className="primary submit" type="submit">
              {login
                ? 'Sign in to your workspace'
                : signup
                  ? 'Create account'
                  : 'Continue'}

              <ArrowRight size={17} />
            </button>
          </form>

          {!forgot && (
            <>
              <div className="or">
                <span />
                OR CONTINUE WITH
                <span />
              </div>

              <div className="social-buttons">
                <button
                  type="button"
                  onClick={() => showSocialMessage('Google')}
                >
                  <Globe size={17} />
                  Google
                </button>

                <button
                  type="button"
                  onClick={() => showSocialMessage('GitHub')}
                >
                  <Code2 size={17} />
                  GitHub
                </button>
              </div>
            </>
          )}

          <p className="switch-line">
            {login ? (
              <>
                New to Knowledge AI?{' '}
                <button type="button" onClick={() => go('signup')}>
                  Create an account
                </button>
              </>
            ) : signup ? (
              <>
                Already have an account?{' '}
                <button type="button" onClick={() => go('login')}>
                  Sign in
                </button>
              </>
            ) : (
              <>
                Remembered your password?{' '}
                <button type="button" onClick={() => go('login')}>
                  Back to sign in
                </button>
              </>
            )}
          </p>

          <div className="prototype">
            <ShieldCheck size={15} />
            UI preview · Real authentication is not connected yet.
          </div>
        </div>

        <aside className="auth-art">
          <div className="auth-art-glow" />

          <div className="auth-art-label">
            <BrainCircuit size={21} />
            KNOWLEDGE AI / WORKSPACE
          </div>

          <div className="auth-art-content">
            <span>LESS SEARCHING. MORE DISCOVERY.</span>

            <h2>
              Your knowledge,
              <br />
              ready when
              <br />
              <em>you need it.</em>
            </h2>

            <p>
              Bring your documents together. Ask questions in plain language.
              Explore the information behind your answers.
            </p>

            <div className="mini-answer">
              <div className="mini-answer-head">
                <span className="mini-brain">
                  <BrainCircuit size={20} />
                </span>

                <b>Your knowledge assistant</b>

                <span className="ready-tag">READY</span>
              </div>

              <blockquote>
                <MessageSquareText size={15} />
                “Summarize the key ideas in my notes.”
              </blockquote>

              <div className="mini-source">
                <FileSearch size={20} />

                <div>
                  <b>Answers from your documents</b>
                  <small>Relevant passages you can explore</small>
                </div>

                <ArrowRight size={16} />
              </div>
            </div>

            <div className="auth-feature-list">
              <span>
                <CheckCircle2 size={15} />
                Context-aware search
              </span>

              <span>
                <FileText size={15} />
                Document-based answers
              </span>
            </div>
          </div>

          <div className="auth-art-foot">
            <UploadCloud size={15} />
            Your documents. One searchable workspace.
          </div>
        </aside>
      </section>

      <footer>
        <span>© 2026 Knowledge AI</span>
        <span>BUILT FOR LEARNING, RESEARCH, AND WORK</span>
      </footer>
    </main>
  )
}

export default function App() {
  const [page, setPage] = useState<Page>('intro')

  if (page === 'workspace') {
    return <Workspace />
  }

  if (page === 'intro') {
    return <Intro go={setPage} />
  }

  return <Auth page={page} go={setPage} />
}