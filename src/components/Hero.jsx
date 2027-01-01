import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion, goToSection } from '../lib/motion.js'
import SilverBadge from './SilverBadge.jsx'

// Full text is always rendered so both lines keep their final size and position;
// the not-yet-typed part is only hidden, so nothing jumps while typing.
function typedText(text, count) {
  const n = Math.max(0, Math.min(text.length, count))
  return (
    <>
      {text.slice(0, n)}
      {n < text.length && (
        <span className="hero-ghost" aria-hidden="true">
          {text.slice(n)}
        </span>
      )}
    </>
  )
}

function Hero({ strings, scrollLabel, ariaLabel }) {
  const [typed1, setTyped1] = useState(0)
  const [typed2, setTyped2] = useState(0)
  const [rotOn, setRotOn] = useState(false)
  const [typed, setTyped] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const [hintReady, setHintReady] = useState(false)
  const introDone = useRef(false)
  const roles = strings.roles
  const rolesKey = roles.join('|')
  const before = strings.beforeName || ''
  const after = strings.afterName || ''
  const nameText = 'Martin'
  const line2Len = before.length + nameText.length + after.length
  // Once the intro is over, always show the full lines: the other language's text can be longer.
  const shown1 = rotOn ? strings.greeting.length : typed1
  const shown2 = rotOn ? line2Len : typed2

  useEffect(() => {
    const timers = []
    const reduce = prefersReducedMotion()

    if (reduce || introDone.current) {
      introDone.current = true
      timers.push(
        setTimeout(() => {
          setTyped1(strings.greeting.length)
          setTyped2(line2Len)
          setRotOn(true)
        }, 0)
      )
      return () => timers.forEach(clearTimeout)
    }

    // Typewriter intro: line 1 types, then line 2, then the role rotator starts.
    const STEP = 70
    let t = 300
    for (let i = 1; i <= strings.greeting.length; i++) {
      timers.push(setTimeout(() => setTyped1(i), t))
      t += STEP
    }
    t += 250
    for (let i = 1; i <= line2Len; i++) {
      timers.push(setTimeout(() => setTyped2(i), t))
      t += STEP
    }
    t += 300
    timers.push(
      setTimeout(() => {
        introDone.current = true
        setRotOn(true)
      }, t)
    )
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!rotOn) return undefined
    if (prefersReducedMotion()) {
      const t = setTimeout(() => {
        setTyped(roles[0])
        setHintReady(true)
      }, 0)
      return () => clearTimeout(t)
    }

    let timer = 0
    let index = 0
    let text = ''
    let deleting = false

    function step() {
      const current = roles[index % roles.length]
      let delay = 70

      if (!deleting) {
        if (text.length < current.length) {
          text = current.slice(0, text.length + 1)
        } else {
          deleting = true
          delay = 1400
          if (index === roles.length - 1) setHintReady(true)
        }
      } else if (text.length > 0) {
        text = current.slice(0, text.length - 1)
        delay = 38
      } else {
        deleting = false
        index += 1
        delay = 300
      }
      setTyped(text)
      timer = setTimeout(step, delay)
    }

    step()
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rotOn, rolesKey])

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 60)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <section className="hero" id="hero" aria-label={ariaLabel}>
      <div className="wrap">
        <div className="hero-block">
          <h1 className="hero-title" aria-label={strings.greeting + ' ' + strings.beforeName + 'Martin' + strings.afterName}>
            <span className={shown1 > 0 ? 'hero-out on' : 'hero-out'}>{typedText(strings.greeting, shown1)}</span>
            <span className={shown2 > 0 ? 'on' : ''}>
              {before && <span className="hero-out">{typedText(before, shown2)}</span>}
              <span className="hero-name">{typedText(nameText, shown2 - before.length)}</span>
              {after && <span className="hero-out">{typedText(after, shown2 - before.length - nameText.length)}</span>}
              <span className={shown2 >= line2Len ? 'hero-ast' : 'hero-ast hero-ghost'} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M12 1.5v21M2.9 6.75l18.2 10.5M2.9 17.25l18.2-10.5" />
                </svg>
              </span>
            </span>
          </h1>
          <div className={rotOn ? 'rot on' : 'rot'} aria-live="polite">
            <span>*</span>
            <span className="txt">{typed}</span>
            <span className="caret" aria-hidden="true" />
          </div>
          <SilverBadge active={rotOn} />
        </div>
      </div>
      <button
        type="button"
        className={'scrollhint' + (hintReady ? ' ready' : '') + (scrolled ? ' gone' : '')}
        tabIndex={scrolled || !hintReady ? -1 : 0}
        aria-hidden={!hintReady}
        onClick={() => goToSection('work')}
      >
        <span>{scrollLabel}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </button>
    </section>
  )
}

export default Hero
