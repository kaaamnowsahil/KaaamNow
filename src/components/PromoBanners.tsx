import { useEffect, useState } from 'react'

import styles from './PromoBanners.module.css'

type Banner = { id: string; title: string; message: string; link_url?: string | null; image_url?: string | null }

const API_BASE = import.meta.env.KAAAMNOW_API_BASE_URL || 'https://kaaamnow-backend.vercel.app'

function uploadedImage(path: string) {
  if (/^https?:\/\//.test(path)) return path
  const origin = API_BASE.replace(/\/api\/v\d+\/?$/, '').replace(/\/$/, '')
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`
}

export function PromoBanners() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const url = `${API_BASE.replace(/\/$/, '')}/api/v1/content/banners?surface=landing`
    fetch(url)
      .then(response => (response.ok ? response.json() : []))
      .then((rows: Banner[]) => {
        setBanners(Array.isArray(rows) ? rows : [])
        setIndex(0)
      })
      .catch(() => setBanners([]))
  }, [])

  useEffect(() => {
    if (banners.length < 2) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => {
      setIndex(current => (current + 1) % banners.length)
    }, 5000)
    return () => window.clearInterval(timer)
  }, [banners.length])

  const banner = banners[Math.min(index, Math.max(banners.length - 1, 0))]
  if (!banner) return null

  const body = (
    <>
      {banner.image_url ? <img alt="" src={uploadedImage(banner.image_url)} /> : null}
      <strong>{banner.title}</strong>
      <span>{banner.message}</span>
    </>
  )

  return (
    <section aria-label="Promotions" aria-roledescription="carousel" className={styles.wrap}>
      {banner.link_url ? (
        <a className={styles.banner} href={banner.link_url}>
          {body}
        </a>
      ) : (
        <p className={styles.banner}>{body}</p>
      )}
      {banners.length > 1 ? (
        <div className={styles.dots}>
          {banners.map((item, dotIndex) => (
            <button
              aria-current={dotIndex === index}
              aria-label={`Slide ${dotIndex + 1} of ${banners.length}`}
              className={styles.dot}
              key={item.id}
              onClick={() => setIndex(dotIndex)}
              type="button"
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
