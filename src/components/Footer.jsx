import { useEffect, useRef, useState } from 'react'
import LanguageSwitch from './LanguageSwitch.jsx'
import ThemeSwitch from './ThemeSwitch.jsx'
import { ArrowNE, ArrowUp } from './icons.jsx'
import { prefersReducedMotion } from '../lib/motion.js'
import partnerBadgeShimmer from '../assets/shopify_silver_partner_shimmer.gif'
import partnerBadge from '../assets/shopify_silver_partner.png'

const EMAIL = 'hello@sagimartin.com'
const PARTNER_URL = 'https://www.shopify.com/partners/directory/partner/sagi-martin-e-v'

function RollLink({ href, label, external }) {
  const extra = external ? { target: '_blank', rel: 'noopener noreferrer' } : {}

  return (
    <a href={href} {...extra}>
      <span>
        {label}
        <ArrowNE />
      </span>
      <span aria-hidden="true">
        {label}
        <ArrowNE />
      </span>
    </a>
  )
}

function Footer({ strings, language, onLanguageChange, barStrings }) {
  const ringText = (strings.top.toUpperCase() + ' • ').repeat(2)
  const credits = strings.credits.replace('{year}', String(new Date().getFullYear()))

  // The mobile badge is a 2 MB GIF and native lazy loading fetches it far too early on a page this short,
  // so the image is only added once the footer is less than a screen away.
  const footerRef = useRef(null)
  const [near, setNear] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    if (near) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true)
      },
      { rootMargin: '600px 0px' }
    )
    observer.observe(footerRef.current)
    return () => observer.disconnect()
  }, [near])

  function backToTop(event) {
    event.preventDefault()
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <footer id="foot" ref={footerRef}>
      <div className="ft-in ft-roll">
        <div className="ft-uphold">
          <button
            type="button"
            className={strings.top.length > 12 ? 'ft-spin long' : 'ft-spin'}
            aria-label={strings.top}
            onClick={backToTop}
          >
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <defs>
                <path id="spinp" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
              </defs>
              <text>
                <textPath href="#spinp" textLength="285" lengthAdjust="spacing">
                  {ringText}
                </textPath>
              </text>
            </svg>
            <span>
              <ArrowUp />
            </span>
          </button>
        </div>
        <nav>
          <RollLink href={'mailto:' + EMAIL} label="Mail" />
          {strings.socials.map((item) => (
            <RollLink key={item.label} href={item.href} label={item.label} external />
          ))}
        </nav>
      </div>
      <div className="ft-bar">
        <a
          className="ft-badge"
          href={PARTNER_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Shopify Silver Partner"
        >
          {near && (
            <picture>
              <source media="(max-width: 860px) and (prefers-reduced-motion: no-preference)" srcSet={partnerBadgeShimmer} />
              <img src={partnerBadge} alt="Shopify Silver Partner" width="808" height="396" />
            </picture>
          )}
        </a>
        <span className="ft-credits">{credits}</span>
        <div className="ft-prefs">
          <LanguageSwitch language={language} onChange={onLanguageChange} label={barStrings.language} />
          <ThemeSwitch label={barStrings.theme} />
        </div>
      </div>
    </footer>
  )
}

export default Footer
