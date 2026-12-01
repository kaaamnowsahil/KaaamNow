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

  useEffect(() => {
    const url = `${API_BASE.replace(/\/$/, '')}/api/v1/content/banners?surface=landing`
    fetch(url)
      .then(response => (response.ok ? response.json() : []))
      .then((rows: Banner[]) => setBanners(Array.isArray(rows) ? rows : []))
      .catch(() => setBanners([]))
  }, [])

  return (
    <div className={styles.wrap}>
      {banners.map(banner => {
        const body = (
          <>
            {banner.image_url ? <img alt="" src={uploadedImage(banner.image_url)} /> : null}
            <strong>{banner.title}</strong>
            <span>{banner.message}</span>
          </>
        )
        return banner.link_url ? (
          <a key={banner.id} className={styles.banner} href={banner.link_url}>
            {body}
          </a>
        ) : (
          <p key={banner.id} className={styles.banner}>
            {body}
          </p>
        )
      })}
    </div>
  )
}
