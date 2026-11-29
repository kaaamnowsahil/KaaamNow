import { useEffect, useState } from 'react'
import styles from './Blog.module.css'

type TodayPost = {
  text: string
  image: string
  tags: string[]
}

function todayInIndia() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function asTodayPost(value: unknown): TodayPost | null {
  if (!value || typeof value !== 'object') return null
  const day = value as Record<string, unknown>
  if (day.date !== todayInIndia() || typeof day.text !== 'string' || typeof day.image !== 'string') return null
  const tags = Array.isArray(day.tags) ? day.tags.filter((tag) => typeof tag === 'string') : []
  return { text: day.text, image: day.image, tags }
}

export function Blog() {
  const [post, setPost] = useState<TodayPost | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/blog/today.json', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setPost(asTodayPost(data)))
      .catch(() => setPost(null))
    return () => controller.abort()
  }, [])

  if (!post) return null

  return (
    <section id="blog" className={`section ${styles.section}`} aria-label="Blog">
      <div className="container">
        <article className={styles.card}>
          <img className={styles.banner} src={`/blog/${post.image}`} alt="" />
          <p className={styles.text}>{post.text}</p>
          {post.tags.length > 0 ? <p className={styles.tags}>{post.tags.join(' ')}</p> : null}
        </article>
      </div>
    </section>
  )
}
