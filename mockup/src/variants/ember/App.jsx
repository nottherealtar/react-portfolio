import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion'
import {
  about,
  contact,
  hero,
  marquee,
  nav,
  process,
  proof,
  services,
  site,
  testimonials,
  work,
} from '../../content'
const EmberField = lazy(() => import('./EmberField'))

const easeOut = [0.22, 1, 0.36, 1]
const creamMark = `${import.meta.env.BASE_URL}brand/tars-mark-cream.png`
const creamMarkWebp = `${import.meta.env.BASE_URL}brand/tars-mark-cream.webp`

const sections = [
  { id: 'hero', label: 'Top' },
  { id: 'proof', label: 'Proof' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'process', label: 'Process' },
  { id: 'testimonials', label: 'Quotes' },
  { id: 'contact', label: 'Contact' },
]

function track(name, data) {
  const payload = data ? { name, data } : { name }
  if (typeof window.va === 'function') {
    window.va('event', payload)
  }
}

const navMarkWebp = `${import.meta.env.BASE_URL}brand/tars-mark-nav.webp`

function MarkImage({ width, height, className, priority = 'nav' }) {
  if (priority === 'nav') {
    const h = height
    const w = Math.round(h * (620 / 760))
    return (
      <svg
        className="toc-mark toc-mark--reveal"
        width={w}
        height={h}
        viewBox="0 0 620 760"
        aria-hidden="true"
      >
        <g className="toc-mark__art">
          <image href={navMarkWebp} x="0" y="0" width="620" height="760" preserveAspectRatio="xMidYMid meet" />
        </g>
      </svg>
    )
  }
  return (
    <picture>
      <source media="(min-width: 761px)" srcSet={creamMarkWebp} type="image/webp" />
      <img className={className} src={creamMarkWebp} alt="" width={width} height={height} decoding="async" />
    </picture>
  )
}

function useDeferredField() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.matchMedia('(max-width: 760px)').matches
    const conn = navigator.connection
    const save = Boolean(conn && conn.saveData)
    const mem = navigator.deviceMemory
    const lowMemory = typeof mem === 'number' && mem > 0 && mem <= 4
    if (reduce || small || save || lowMemory) return undefined
    let cancelled = false
    let armed = false
    let idleId = 0
    let timer = 0
    let observer
    const start = () => {
      if (!cancelled) setShow(true)
    }
    const arm = () => {
      if (cancelled) return
      // Idle after LCP. A long timeout keeps the chunk out of the first paint.
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(start, { timeout: 8000 })
      } else {
        timer = window.setTimeout(start, 8000)
      }
    }
    const afterLcp = () => {
      if (cancelled || armed) return
      armed = true
      // Stay quiet through the first paint. The scene starts only after that gap,
      // then on idle, so it is not on the LCP path.
      timer = window.setTimeout(arm, 8000)
    }
    try {
      observer = new PerformanceObserver((list) => {
        if (!list.getEntries().length) return
        observer.disconnect()
        afterLcp()
      })
      observer.observe({ type: 'largest-contentful-paint', buffered: true })
    } catch {
      observer = undefined
    }
    const fallback = window.setTimeout(afterLcp, 6000)
    return () => {
      cancelled = true
      window.clearTimeout(fallback)
      observer?.disconnect()
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId)
      if (timer) window.clearTimeout(timer)
    }
  }, [])
  return show
}

function BrandWord({ className = 'brand-word' }) {
  return (
    <span className={className}>
      <span className="brand-word__tars">Tars</span>
      <span className="brand-word__cafe">OnlineCafe</span>
    </span>
  )
}

function Icon({ name }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }
  if (name === 'route') {
    return (
      <svg {...common}>
        <circle cx="6" cy="19" r="2.2" />
        <circle cx="18" cy="5" r="2.2" />
        <path d="M8 18.2C12 18 14 14 14 10V8.5" />
      </svg>
    )
  }
  if (name === 'shield') {
    return (
      <svg {...common}>
        <path d="M12 3l7 3v5c0 5-3.2 8.2-7 10-3.8-1.8-7-5-7-10V6l7-3z" />
        <path d="M9.5 12.2l1.8 1.8 3.4-3.6" />
      </svg>
    )
  }
  if (name === 'chat') {
    return (
      <svg {...common}>
        <path d="M5 6.5A2.5 2.5 0 017.5 4h9A2.5 2.5 0 0119 6.5v6A2.5 2.5 0 0116.5 15H10l-4 3.2V6.5z" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.4" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.4" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.4" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.4" />
    </svg>
  )
}

function Reveal({ children, className, role }) {
  return (
    <div className={['ledger-reveal', className].filter(Boolean).join(' ')} role={role}>
      {children}
    </div>
  )
}

function CountUp({ to, suffix = '' }) {
  const ref = useRef(null)
  const [value, setValue] = useState(to)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let frame = 0
    let started = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return
        started = true
        const begin = performance.now()
        const duration = 900
        const tick = (now) => {
          const progress = Math.min(1, (now - begin) / duration)
          const eased = 1 - (1 - progress) ** 3
          setValue(Math.round(to * eased))
          if (progress < 1) frame = requestAnimationFrame(tick)
        }
        setValue(0)
        frame = requestAnimationFrame(tick)
        io.disconnect()
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [to])
  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  )
}

function KineticText({ text, className, as: Tag = 'p', delay = 0 }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  // SSR + first client paint: plain text (hydration-safe + visible for LCP).
  if (!mounted) {
    return <Tag className={className}>{text}</Tag>
  }

  const words = text.split(/(\s+|(?<=[a-z])(?=[A-Z]))/).filter((w) => w !== '')
  let charIndex = 0
  return (
    <Tag className={`${className} kinetic`}>
      {words.map((word, wi) => {
        if (/^\s+$/.test(word)) {
          charIndex += word.length
          return <span key={`sp-${wi}`}>{'\u00A0'}</span>
        }
        const chars = word.split('')
        const start = charIndex
        charIndex += chars.length
        return (
          <span className="kinetic-word" key={`w-${wi}-${word}`}>
            {chars.map((ch, i) => (
              <motion.span
                key={`${ch}-${start + i}`}
                aria-hidden="true"
                initial={{ opacity: 0, y: '0.55em' }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: easeOut, delay: delay + (start + i) * 0.024 }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
        )
      })}
    </Tag>
  )
}

function Magnetic({ className, href, children, ...rest }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()

  const onMove = (e) => {
    if (reduce || !ref.current || window.matchMedia('(pointer: coarse)').matches) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    ref.current.style.transform = `translate(${x * 0.16}px, ${y * 0.2}px)`
  }

  const onLeave = () => {
    if (ref.current) ref.current.style.transform = 'translate(0, 0)'
  }

  return (
    <a ref={ref} className={className} href={href} onPointerMove={onMove} onPointerLeave={onLeave} {...rest}>
      {children}
    </a>
  )
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.2 })
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />
}

function PointerGlow() {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const el = ref.current
    const onMove = (e) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return <div className="pointer-glow" ref={ref} aria-hidden="true" />
}

function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)
  const toggleRef = useRef(null)
  const panelRef = useRef(null)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 18)
      const coarse = window.matchMedia('(pointer: coarse)').matches
      setHidden(!coarse && y > 140 && y > lastY.current)
      lastY.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return undefined
    const y = window.scrollY
    const html = document.documentElement
    html.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.top = `-${y}px`
    document.body.style.left = '0'
    document.body.style.right = '0'
    document.body.style.width = '100%'
    return () => {
      html.style.overflow = ''
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.left = ''
      document.body.style.right = ''
      document.body.style.width = ''
      window.scrollTo(0, y)
    }
  }, [open])

  const close = () => {
    setOpen(false)
    requestAnimationFrame(() => {
      toggleRef.current?.focus()
    })
  }

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const shell = document.querySelector('.app-shell')
    shell?.setAttribute('inert', '')
    const panel = panelRef.current
    if (!panel) {
      return () => {
        shell?.removeAttribute('inert')
      }
    }
    const focusable = panel.querySelectorAll('a[href], button:not([disabled])')
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    first?.focus()
    const onTab = (event) => {
      if (event.key !== 'Tab' || focusable.length === 0) return
      if (event.shiftKey) {
        if (document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        }
      } else if (document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    panel.addEventListener('keydown', onTab)
    return () => {
      panel.removeEventListener('keydown', onTab)
      shell?.removeAttribute('inert')
    }
  }, [open])

  const onSheetDragEnd = (_event, info) => {
    if (info.offset.y > 72 || info.velocity.y > 650) {
      close()
      return
    }
  }

  const sheet = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="nav-sheet"
          className="nav-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          onClick={close}
        >
          <motion.div
            className="nav-sheet__dim"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            ref={panelRef}
            id="ember-mobile-nav"
            className="nav-sheet__panel"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.62 }}
            dragMomentum={false}
            onDragEnd={onSheetDragEnd}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="nav-sheet__handle" aria-hidden="true">
              <span />
            </div>
            <p className="nav-sheet__hint">Swipe down to close</p>
            {nav.map((item, i) => (
              <motion.a
                key={item.href}
                href={item.href}
                onClick={close}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.04 }}
              >
                {item.label}
              </motion.a>
            ))}
            <a className="btn btn-primary nav-sheet__cta" href="#contact" data-track="cta_menu" onClick={close}>
              Start a project
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <>
      <nav
        className={`site-nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !open ? 'is-hidden' : ''} ${open ? 'is-menu-open' : ''}`}
        aria-label="Main navigation"
      >
        <a className="nav-brand" href="#hero" onClick={close}>
          <MarkImage width={31} height={38} />
          <BrandWord />
        </a>
        <ul className="nav-links">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>
        <Magnetic className="btn btn-primary nav-cta" href="#contact" data-track="cta_nav">
          Let&apos;s talk
        </Magnetic>
        <button
          ref={toggleRef}
          className={`nav-toggle ${open ? 'is-open' : ''}`}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="ember-mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </nav>

      {typeof document !== 'undefined' ? createPortal(sheet, document.body) : null}
    </>
  )
}

function BrandOrb() {
  const reduce = useReducedMotion()
  return (
    <div className="brand-orb" aria-hidden="true">
      <svg className="brand-orb__ring" viewBox="0 0 200 200" style={reduce ? { animation: 'none' } : undefined}>
        <defs>
          <path id="circlePath" d="M 100,100 m -78,0 a 78,78 0 1,1 156,0 a 78,78 0 1,1 -156,0" />
        </defs>
        <text>
          <textPath href="#circlePath">BREW · BUILD · SHIP · TARS ONLINE CAFE · EST 2020 · </textPath>
        </text>
      </svg>
      <div className="brand-orb__core">
        <MarkImage width={620} height={760} priority="orb" />
      </div>
    </div>
  )
}

const heroPosterAlt =
  'Cream ceramic globe with coffee-stain continents inside a coffee-ring orbit on kraft paper, roast grounds drifting.'

const phonePosterSizes = '(max-width: 760px) 92vw, 640px'

function HeroPoster() {
  return (
    <picture className="hero-poster">
      <source
        media="(max-width: 760px) and (prefers-reduced-motion: no-preference)"
        type="image/avif"
        sizes={phonePosterSizes}
        srcSet="/media/hero/hero-poster-phone-480.avif 480w, /media/hero/hero-poster-phone-640.avif 640w, /media/hero/hero-poster-phone-720.avif 720w"
      />
      <source
        media="(max-width: 760px) and (prefers-reduced-motion: no-preference)"
        type="image/webp"
        sizes={phonePosterSizes}
        srcSet="/media/hero/hero-poster-phone-480.webp 480w, /media/hero/hero-poster-phone-640.webp 640w, /media/hero/hero-poster-phone-720.webp 720w"
      />
      <img
        alt={heroPosterAlt}
        width={640}
        height={480}
        decoding="async"
        fetchPriority="high"
      />
    </picture>
  )
}

function AmbientLoop({ active }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active || !ref.current) return undefined
    const video = ref.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      video.pause()
      return undefined
    }
    let idleId = 0
    let timer = 0
    const start = () => {
      video.play().catch(() => {})
    }
    if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(start, { timeout: 6000 })
    else timer = window.setTimeout(start, 4000)
    return () => {
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId)
      if (timer) window.clearTimeout(timer)
      video.pause()
    }
  }, [active])
  if (!active) return null
  return (
    <video
      ref={ref}
      className="hero-ambient"
      muted
      playsInline
      loop
      preload="none"
      poster="/media/video/ambient-loop-poster-1280x720.webp"
      aria-hidden="true"
    >
      <source src="/media/video/ambient-loop-1280x720.webm" type="video/webm" />
      <source src="/media/video/ambient-loop-1280x720.mp4" type="video/mp4" />
    </video>
  )
}

function Hero({ scrollProgress }) {
  const fieldReady = useDeferredField()
  const [stillLarge, setStillLarge] = useState(false)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const small = window.matchMedia('(max-width: 760px)').matches
    const save = Boolean(navigator.connection && navigator.connection.saveData)
    const mem = navigator.deviceMemory
    const lowMemory = typeof mem === 'number' && mem > 0 && mem <= 4
    setStillLarge(!reduce && !small && !save && lowMemory)
  }, [])

  return (
    <section id="hero" className="hero">
      <div className="hero__stage">
        <div className="ember-field ember-field--static" aria-hidden="true" />
        <HeroPoster />
        {stillLarge ? (
          <picture className="hero-poster hero-poster--force">
            <source srcSet="/media/hero/hero-poster-square-1440x1440.avif" type="image/avif" />
            <source srcSet="/media/hero/hero-poster-square-1440x1440.webp" type="image/webp" />
            <img src="/media/hero/hero-poster-square-1440x1440.webp" alt={heroPosterAlt} width={1440} height={1440} decoding="async" />
          </picture>
        ) : null}
        <AmbientLoop active={stillLarge && !fieldReady} />
        {fieldReady ? (
          <Suspense fallback={null}>
            <EmberField scrollProgress={scrollProgress} />
          </Suspense>
        ) : null}
        <div className="hero__aurora" aria-hidden="true" />
        <div className="hero__veil" />
        <BrandOrb />
      </div>

      {/* Hero copy uses CSS entrance so prerendered HTML paints without opacity:0 */}
      <div className="hero__content">
        <p className="hero__brand hero-rise">
          <KineticText className="brand-word__tars" text="Tars" as="span" delay={0.05} />
          <KineticText className="brand-word__cafe" text="OnlineCafe" as="span" delay={0.14} />
        </p>
        <p className="hero__est-pill hero-rise hero-rise--d1">{site.est}</p>
        <h1 className="hero__headline hero-rise hero-rise--d2">{hero.headline}</h1>
        <p className="hero__body hero-rise hero-rise--d3">{hero.body}</p>
        <div className="hero__ctas hero-rise hero-rise--d4">
          <Magnetic className="btn btn-primary" href={hero.primaryCta.href} data-track="cta_work">
            {hero.primaryCta.label}
          </Magnetic>
          <Magnetic className="btn btn-ghost" href={hero.secondaryCta.href} data-track="cta_contact">
            {hero.secondaryCta.label}
          </Magnetic>
        </div>
        <p className="hero__meta">
          {site.founder} · {site.location} · {site.tagline}
        </p>
      </div>

      <a className="scroll-cue" href="#proof" aria-label="Scroll to content">
        <span />
      </a>
    </section>
  )
}

function Marquee() {
  const [paused, setPaused] = useState(false)
  const items = [...marquee, ...marquee]
  return (
    <div className={`marquee ${paused ? 'is-paused' : ''}`}>
      <button
        type="button"
        className="marquee__pause"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        {paused ? 'Play motion' : 'Pause motion'}
      </button>
      <div className="marquee__track" aria-hidden="true">
        {items.map((item, i) => (
          <span key={`${item}-${i}`}>{item}</span>
        ))}
      </div>
    </div>
  )
}

function Proof() {
  return (
    <section id="proof" className="proof">
      <div className="section-shell">
        <Reveal>
          <p className="eyebrow">{proof.eyebrow}</p>
          <h2 className="section-title">{proof.title}</h2>
          <p className="section-lead">{proof.lead}</p>
        </Reveal>
        <div className="proof-stats">
          {proof.stats.map((stat) => (
            <div key={stat.label} className="proof-stat ledger-reveal">
              <strong>
                {typeof stat.to === 'number' ? <CountUp to={stat.to} suffix={stat.suffix} /> : stat.text}
              </strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
        <div className="rule-draw" aria-hidden="true" />
        <div className="proof-grid">
          {proof.items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06} className="proof-card">
              <div className="proof-card__icon">
                <Icon name={item.icon} />
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="about">
      <div className="section-shell">
        <Reveal>
          <p className="eyebrow">{about.eyebrow}</p>
          <h2 className="section-title">{about.title}</h2>
          <p className="section-lead">{about.lead}</p>
        </Reveal>
        <div className="about-grid">
          <Reveal className="about-facts">
            <dl>
              {about.facts.map((fact) => (
                <div key={fact.label}>
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.08} className="about-story">
            <h3>{about.storyTitle}</h3>
            {about.story.map((p) => (
              <p key={p.slice(0, 28)}>{p}</p>
            ))}
            <ul className="pill-row">
              {about.pills.map((pill) => (
                <li key={pill}>{pill}</li>
              ))}
            </ul>
            <div className="stack-row">
              {about.stack.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
            <div className="about-social">
              <a href={site.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                GitHub
              </a>
              <a href={site.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                YouTube
              </a>
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                Instagram
              </a>
              <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                LinkedIn
              </a>
            </div>
            <aside id="hiring" className="recruiter-card" aria-labelledby="hiring-title" tabIndex={-1}>
              <p id="hiring-title" className="eyebrow">
                {about.recruiter.title}
              </p>
              <p className="recruiter-card__hint">{about.recruiter.hint}</p>
              <p className="recruiter-card__summary">{about.recruiter.summary}</p>
              <dl className="recruiter-facts">
                {about.recruiter.facts.map((fact) => (
                  <div key={fact.label} className="recruiter-facts__row">
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="recruiter-card__label">Titles recruiters search</p>
              <ul className="recruiter-titles">
                {about.recruiter.searchTitles.map((title) => (
                  <li key={title}>{title}</li>
                ))}
              </ul>
              <p className="recruiter-card__cta">{about.recruiter.cta}</p>
              <div className="recruiter-links">
                <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                </a>
                <a href={site.social.github} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
                <a href={site.social.blog}>Blog</a>
                <a href="#contact">Contact</a>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section id="services" className="services">
      <div className="section-shell">
        <Reveal>
          <p className="eyebrow">{services.eyebrow}</p>
          <h2 className="section-title">{services.title}</h2>
          <p className="section-lead">{services.subtitle}</p>
        </Reveal>
        <div className="services-layout">
          <Reveal className="services-intro">
            <p>{services.intro}</p>
            <a href="#contact" data-track="cta_services">
              Discuss your project →
            </a>
          </Reveal>
          <div className="service-list" role="list">
            {services.items.map((item, i) => (
              <Reveal key={item.num} delay={i * 0.07} className="service-item" role="listitem">
                <span className="service-num">{item.num}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Work() {
  const project = work.project
  const [activeSpot, setActiveSpot] = useState(0)

  return (
    <section id="work" className="work">
      <div className="section-shell">
        <Reveal>
          <p className="eyebrow">{work.eyebrow}</p>
          <h2 className="section-title">{work.title}</h2>
          <p className="section-lead">{work.subtitle}</p>
        </Reveal>

        <div className="work-stage">
          <Reveal className="work-copy">
            <div className="work-kicker">
              <span className="live-badge">{project.badge}</span>
              <span>{project.meta}</span>
            </div>
            <h3>{project.name}</h3>
            <p className="work-url">
              <a href={project.url} target="_blank" rel="noopener noreferrer">
                {project.urlLabel}
              </a>
            </p>
            <p className="work-tagline">{project.tagline}</p>
            <ul className="work-highlights">
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="work-metrics">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <strong>{m.value}</strong>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
            <div className="work-stack">
              {project.stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <div className="work-actions">
              <Magnetic
                className="btn btn-primary"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                data-track="cta_live_site"
              >
                Visit live site
              </Magnetic>
              <Magnetic className="btn btn-ghost" href={project.casePath} data-track="cta_case_study">
                Read the case study
              </Magnetic>
              <Magnetic className="btn btn-ghost" href="#contact" data-track="cta_similar">
                Build something similar
              </Magnetic>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="work-visual">
            <div className="device-frame">
              <div className="device-frame__chrome" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>{project.urlLabel}</span>
              </div>
              <div className="device-frame__screen">
                <div className="device-frame__demo" aria-hidden="true">
                  <strong>
                    solve my<span>PROBLEM</span>
                  </strong>
                  <p>Email marketing &amp; lead generation for growing businesses</p>
                  <em>Get a Free Quote</em>
                </div>
                {project.hotspots.map((spot, i) => (
                  <button
                    key={spot.label}
                    type="button"
                    className={`hotspot hotspot--${i} ${activeSpot === i ? 'is-active' : ''}`}
                    onClick={() => setActiveSpot(i)}
                    aria-label={spot.label}
                    aria-pressed={activeSpot === i}
                  >
                    <span />
                  </button>
                ))}
              </div>
            </div>
            <div className="hotspot-card" aria-live="polite">
              <p className="eyebrow">{project.hotspots[activeSpot].label}</p>
              <p>{project.hotspots[activeSpot].detail}</p>
            </div>
            <aside className="work-aside">
              <p className="eyebrow">Why this matters</p>
              <p>{project.aside}</p>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function useSnapIndex(ref) {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const onScroll = () => {
      const cards = [...el.children]
      if (!cards.length) return
      const edge = el.getBoundingClientRect().left
      let best = 0
      let bestDist = Infinity
      cards.forEach((card, i) => {
        const dist = Math.abs(card.getBoundingClientRect().left - edge)
        if (dist < bestDist) {
          bestDist = dist
          best = i
        }
      })
      setIndex(best)
    }
    onScroll()
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [ref])
  return index
}

function RailStatus({ index, count, label }) {
  return (
    <p className="rail-status">
      <span>
        {index + 1} / {count}
      </span>
      <span className="rail-dots" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <i key={label + i} className={i === index ? 'is-on' : ''} />
        ))}
      </span>
      <span className="sr-only">
        {label}, card {index + 1} of {count}
      </span>
    </p>
  )
}

function Process() {
  const railRef = useRef(null)
  const index = useSnapIndex(railRef)
  return (
    <section id="process" className="process">
      <div className="section-shell">
        <Reveal>
          <h2 className="section-title">{process.title}</h2>
          <p className="section-lead">{process.subtitle}</p>
        </Reveal>
        <RailStatus index={index} count={process.steps.length} label="How it works" />
        <div className="process-rail" ref={railRef} tabIndex={0} role="region" aria-label="How it works">
          {process.steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 0.08} className="process-card" shift={false}>
              <div className="process-card__num">{String(i + 1).padStart(2, '0')}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Testimonials() {
  const railRef = useRef(null)
  const index = useSnapIndex(railRef)
  return (
    <section id="testimonials" className="testimonials">
      <div className="section-shell">
        <Reveal>
          <h2 className="section-title">{testimonials.title}</h2>
        </Reveal>
        <RailStatus index={index} count={testimonials.items.length} label="Recommendations" />
        <div className="testimonial-rail" ref={railRef} tabIndex={0} role="region" aria-label="Recommendations">
          {testimonials.items.map((item, i) => (
            <Reveal key={item.name} delay={i * 0.07} className="testimonial-card" shift={false}>
              <p>“{item.quote}”</p>
              <footer>
                <div className="avatar" aria-hidden="true">
                  {item.initials}
                </div>
                <div>
                  <cite>{item.name}</cite>
                  <span>{item.role}</span>
                </div>
                <a href={item.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`in: ${item.name} on LinkedIn`}>
                  in
                </a>
              </footer>
              <div className="verified">✓ {item.verified}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const formRef = useRef(null)

  useEffect(() => {
    const node = formRef.current?.querySelector('.h-captcha')
    if (node && window.matchMedia('(max-width: 380px)').matches) node.dataset.size = 'compact'
  }, [])

  useEffect(() => {
    const section = document.getElementById('contact')
    if (!section) return undefined
    let loaded = false
    const load = () => {
      if (loaded) return
      loaded = true
      if (document.querySelector('script[data-contact-client]')) return
      const script = document.createElement('script')
      script.src = 'https://web3forms.com/client/script.js'
      script.defer = true
      script.dataset.contactClient = 'true'
      document.body.appendChild(script)
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        load()
        observer.disconnect()
      },
      { rootMargin: '240px' },
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (sent) return
    const render = window.hcaptcha?.render
    const nodes = formRef.current?.querySelectorAll('.h-captcha')
    if (!render || !nodes?.length) return
    nodes.forEach((node) => {
      if (node.dataset.hcaptchaWidgetId) return
      if (window.matchMedia('(max-width: 380px)').matches) node.dataset.size = 'compact'
      try {
        const id = render(node)
        if (id != null) node.dataset.hcaptchaWidgetId = String(id)
      } catch {
        /* widget may already be bound by web3forms script */
      }
    })
  }, [sent])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    const form = e.currentTarget
    const data = new FormData(form)
    // Production honeypot — bots that fill this are silently dropped
    if (String(data.get('botcheck') || '').trim()) {
      setSent(true)
      form.reset()
      return
    }
    const name = String(data.get('name') || '').trim()
    const email = String(data.get('email') || '').trim()
    const company = String(data.get('company') || '').trim()
    const project_type = String(data.get('project_type') || '').trim()
    const message = String(data.get('message') || '').trim()
    const hCaptchaResponse = String(data.get('h-captcha-response') || '').trim()

    if (!name || !email || !project_type || message.length < 10) {
      setError('Please complete all required fields.')
      return
    }
    if (!hCaptchaResponse) {
      setError('Please complete the verification.')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/submit-contact', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          company,
          project_type,
          message,
          hCaptchaResponse,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (res.ok && json.success) {
        setSent(true)
        track('contact_submit', { result: 'ok' })
        form.reset()
        try {
          window.hcaptcha?.reset?.()
        } catch {
          /* noop */
        }
      } else {
        setError(json.message || 'Submission failed. Please try again in a few minutes.')
        try {
          window.hcaptcha?.reset?.()
        } catch {
          /* noop */
        }
      }
    } catch {
      setError('Network error while sending. Please try again.')
      try {
        window.hcaptcha?.reset?.()
      } catch {
        /* noop */
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="contact" className="contact">
      <div className="section-shell">
        <Reveal>
          <h2 className="section-title">{contact.title}</h2>
          <p className="section-lead">{contact.subtitle}</p>
        </Reveal>
        <Reveal className="contact-panel">
          {sent ? (
            <div className="contact-success" aria-live="polite">
              <h3>Got it</h3>
              <p>I&apos;ll be back within 24 hours.</p>
              <button className="btn btn-ghost" type="button" onClick={() => setSent(false)}>
                Send another message
              </button>
            </div>
          ) : (
            <form ref={formRef} className="contact-form" onSubmit={onSubmit} noValidate>
              <input
                type="text"
                name="botcheck"
                defaultValue=""
                tabIndex={-1}
                autoComplete="off"
                className="hp-field"
                aria-hidden="true"
              />
              <div className="contact-row">
                <label className="field">
                  <span>Name *</span>
                  <input
                    name="name"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    aria-describedby={error ? 'ember-contact-error' : undefined}
                  />
                </label>
                <label className="field">
                  <span>Company</span>
                  <input name="company" autoComplete="organization" placeholder="Optional" />
                </label>
              </div>
              <label className="field">
                <span>Email *</span>
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  aria-describedby={error ? 'ember-contact-error' : undefined}
                />
              </label>
              <label className="field">
                <span>Project type *</span>
                <select
                  name="project_type"
                  required
                  defaultValue=""
                  aria-describedby={error ? 'ember-contact-error' : undefined}
                >
                  <option value="" disabled>
                    Select a category…
                  </option>
                  {contact.types.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Tell me about it *</span>
                <textarea
                  name="message"
                  rows={5}
                  required
                  placeholder="Describe the problem you’re trying to solve…"
                  aria-describedby={error ? 'ember-contact-error' : undefined}
                />
              </label>
              <div className="field contact-hcaptcha">
                <span id="ember-captcha-label">Verification *</span>
                <div
                  className="h-captcha"
                  data-captcha="true"
                  data-theme="light"
                  data-size="normal"
                  role="group"
                  aria-labelledby="ember-captcha-label"
                  aria-describedby={error ? 'ember-contact-error' : undefined}
                  suppressHydrationWarning
                />
              </div>
              {error ? (
                <p id="ember-contact-error" className="contact-note contact-note--error" role="alert">
                  {error}
                </p>
              ) : null}
              <button className="btn btn-primary" type="submit" disabled={submitting} data-track="contact_attempt">
                {submitting ? 'Sending…' : 'Send message'}
              </button>
            </form>
          )}
        </Reveal>
        <div className="coffee-support">
          <p>{contact.coffeeText}</p>
          <a
            className="btn btn-ghost"
            href={site.social.coffee}
            target="_blank"
            rel="noopener noreferrer"
            data-track="cta_coffee"
          >
            Buy me a coffee
          </a>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="section-shell footer-inner">
        <div className="footer-brand">
          <BrandWord />
        </div>
        <div className="footer-links">
          <a href={site.social.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a href={site.social.youtube} target="_blank" rel="noopener noreferrer">
            YouTube
          </a>
          <a href={site.social.instagram} target="_blank" rel="noopener noreferrer">
            Instagram
          </a>
          <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn
          </a>
          <a href={site.social.blog}>Blog</a>
        </div>
        <p className="footer-copy">© 2020 to 2026 {site.brand}. All rights reserved.</p>
      </div>
    </footer>
  )
}


function SectionIndex() {
  const [active, setActive] = useState(sections[0].id)
  useEffect(() => {
    const nodes = sections
      .map((section) => document.getElementById(section.id))
      .filter(Boolean)
    if (!nodes.length) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target?.id) setActive(visible.target.id)
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: [0.1, 0.25, 0.5] },
    )
    nodes.forEach((node) => io.observe(node))
    return () => io.disconnect()
  }, [])

  return (
    <nav className="section-index" aria-label="Section index">
      <ol>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={`#${section.id}`} aria-current={active === section.id ? 'true' : undefined}>
              <span className="section-index__dot" aria-hidden="true" />
              <span className="section-index__label">{section.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export default function App() {
  const { scrollYProgress } = useScroll()

  useEffect(() => {
    const onClick = (event) => {
      const el = event.target.closest('[data-track]')
      if (!el) return
      track(el.dataset.track, { href: el.getAttribute('href') || el.tagName.toLowerCase() })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  useEffect(() => {
    if (!document.documentElement.classList.contains('ledger-io')) return undefined
    const scrubRules = document.documentElement.classList.contains('ledger-view')
    const nodes = [...document.querySelectorAll(scrubRules ? '.ledger-reveal' : '.ledger-reveal, .rule-draw')]
    nodes.forEach((node) => {
      if (node.getBoundingClientRect().top > window.innerHeight * 0.92) {
        node.classList.add('ledger-wait')
      }
    })
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const parent = entry.target.parentElement
          const siblings = parent ? [...parent.children] : []
          const index = siblings.indexOf(entry.target)
          const stagger = index < 0 ? 0 : Math.min(index, 4) * 60
          entry.target.style.animationDelay = `${stagger}ms`
          entry.target.classList.remove('ledger-wait')
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        })
      },
      { threshold: 0.15 },
    )
    document.querySelectorAll('.ledger-wait').forEach((node) => io.observe(node))
    return () => io.disconnect()
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ScrollProgress />
      <PointerGlow />
      <div className="noise-layer" aria-hidden="true" />
      <div className="app-shell">
        <Nav />
        <SectionIndex />
        <main id="main" tabIndex={-1}>
          <Hero scrollProgress={scrollYProgress} />
          <Marquee />
          <Proof />
          <About />
          <Services />
          <Work />
          <Process />
          <Testimonials />
          <Contact />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  )
}
