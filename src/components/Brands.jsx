import { useMemo, useRef } from 'react'
import { PARTNERS } from '../content/index.js'
import { slideToNode } from '../lib/motion.js'

// enough copies that the strip stays full on very wide screens; the animation moves by exactly one
const COPIES = [0, 1, 2, 3]

// opens the project in the projects list, the same way as clicking its row
function openProject(id) {
  const row = document.getElementById('row-' + id)
  if (!row) return
  if (row.getAttribute('aria-expanded') === 'true') slideToNode(row.closest('.item'))
  else row.click()
  row.focus({ preventScroll: true })
}

function Mark({ brand }) {
  if (!brand.logo) return <span className="bname">{brand.name}</span>

  // logos get a similar visual area, whatever their proportions are
  const style = { '--ar': brand.ratio, '--w': Math.sqrt(brand.ratio) * (brand.scale || 1) }
  return <img src={brand.logo} alt="" style={style} decoding="async" draggable="false" />
}

function Brands({ strings, projects, language }) {
  const stripRef = useRef(null)

  const brands = useMemo(
    () =>
      [
        ...projects.map((project) => ({
          id: project.id,
          name: project.title,
          logo: project.imageLight,
          ratio: project.logoRatio,
          scale: project.logoStripScale,
          own: true
        })),
        ...PARTNERS
      ].sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase(), language)),
    [projects, language]
  )

  return (
    <section className="brands" aria-label={strings.title}>
      <div className="wrap">
        <h2 className="eyebrow">{strings.title}</h2>
      </div>
      <div
        className="bstrip"
        ref={stripRef}
        onBlur={() => {
          // tabbing to a logo outside the view scrolls the strip, so put it back afterwards
          if (stripRef.current) stripRef.current.scrollLeft = 0
        }}
      >
        <div className="btrack" style={{ '--n': brands.length }}>
          {COPIES.map((copy) => (
            <ul key={copy} aria-hidden={copy > 0 || undefined}>
              {brands.map((brand) => {
                const tabIndex = copy > 0 ? -1 : undefined
                return (
                  <li key={brand.id}>
                    {brand.own ? (
                      <button
                        type="button"
                        tabIndex={tabIndex}
                        aria-label={`${brand.name}: ${strings.open}`}
                        onClick={() => openProject(brand.id)}
                      >
                        <Mark brand={brand} />
                      </button>
                    ) : brand.url ? (
                      <a
                        href={brand.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={tabIndex}
                        aria-label={`${brand.name}: ${strings.visit}`}
                      >
                        <Mark brand={brand} />
                      </a>
                    ) : (
                      <span className="bplain" role="img" aria-label={brand.name}>
                        <Mark brand={brand} />
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Brands
