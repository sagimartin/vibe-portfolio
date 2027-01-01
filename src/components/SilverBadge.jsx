import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion.js'
import badgeStill from '../assets/shopify_silver_partner_square.png'
import badgeVideo from '../assets/shopify_silver_partner_square_shimmer.mp4'

const PARTNER_URL = 'https://www.shopify.com/partners/directory/partner/sagi-martin-e-v'

// The clip is made to loop: the bag draws itself in, holds, then fades out again from about 3.9s.
// Stopping inside the hold leaves the finished badge on screen.
const HOLD_AT = 3.2

/* Shopify's own badge files, unmodified. The shimmer plays once when `active` turns on and the badge is
   in view. Reduced motion, or a browser that refuses to autoplay (iOS Low Power Mode), gets the still. */
function SilverBadge({ active }) {
  const linkRef = useRef(null)
  const videoRef = useRef(null)
  const [still, setStill] = useState(() => prefersReducedMotion() || typeof IntersectionObserver === 'undefined')
  const [started, setStarted] = useState(false)
  const shown = active && (still || started)

  useEffect(() => {
    const video = videoRef.current
    if (!active || still || !video) return undefined

    let live = true
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        video.muted = true
        video.play().catch(() => {
          if (live) setStill(true)
        })
      },
      { threshold: 0.5 }
    )
    observer.observe(linkRef.current)
    return () => {
      live = false
      observer.disconnect()
    }
  }, [active, still])

  function holdAtEnd(event) {
    if (event.currentTarget.currentTime >= HOLD_AT) event.currentTarget.pause()
  }

  return (
    <a
      ref={linkRef}
      className={shown ? 'hero-badge on' : 'hero-badge'}
      href={PARTNER_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Shopify Silver Partner"
    >
      {still ? (
        <img src={badgeStill} alt="" width="368" height="368" />
      ) : (
        <video
          ref={videoRef}
          src={badgeVideo}
          width="736"
          height="736"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          onPlaying={() => setStarted(true)}
          onTimeUpdate={holdAtEnd}
          onError={() => setStill(true)}
        />
      )}
    </a>
  )
}

export default SilverBadge
