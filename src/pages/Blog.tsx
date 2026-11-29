import { useEffect, useState } from 'react'
import styles from './Blog.module.css'

type TodayPost = {
  date: string
  job: string
  city: string
  text: string
  gif: string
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
  const post = value as Record<string, unknown>
  if (post.date !== todayInIndia()) return null
  if (
    typeof post.job !== 'string' ||
    typeof post.city !== 'string' ||
    typeof post.text !== 'string' ||
    typeof post.gif !== 'string'
  ) {
    return null
  }
  return {
    date: post.date,
    job: post.job,
    city: post.city,
    text: post.text,
    gif: post.gif,
  }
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
      <div className={`container ${styles.post}`}>
        <img className={styles.gif} src={`/blog/${post.gif}`} alt="" />
        <p className={styles.meta}>
          {post.job} · {post.city}
        </p>
        <p className={styles.text}>{post.text}</p>
      </div>
    </section>
  )
}
