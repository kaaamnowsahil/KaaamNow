import { useEffect, useState } from 'react'
import styles from './Blog.module.css'

type TodayItem = {
  job: string
  city: string
  text: string
  gif: string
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

function asTodayPosts(value: unknown): TodayItem[] | null {
  if (!value || typeof value !== 'object') return null
  const day = value as Record<string, unknown>
  if (day.date !== todayInIndia() || !Array.isArray(day.posts)) return null
  const posts = day.posts.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const post = item as Record<string, unknown>
    if (
      typeof post.job !== 'string' ||
      typeof post.city !== 'string' ||
      typeof post.text !== 'string' ||
      typeof post.gif !== 'string'
    ) {
      return []
    }
    const tags = Array.isArray(post.tags) ? post.tags.filter((tag) => typeof tag === 'string') : []
    return [{ job: post.job, city: post.city, text: post.text, gif: post.gif, tags }]
  })
  return posts.length > 0 ? posts : null
}

export function Blog() {
  const [posts, setPosts] = useState<TodayItem[] | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/blog/today.json', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setPosts(asTodayPosts(data)))
      .catch(() => setPosts(null))
    return () => controller.abort()
  }, [])

  if (!posts) return null

  return (
    <section id="blog" className={`section ${styles.section}`} aria-label="Blog">
      <div className="container">
        <ol className={styles.column}>
          {posts.map((post) => (
            <li key={`${post.job}-${post.city}`} className={styles.card}>
              <img className={styles.gif} src={`/blog/${post.gif}`} alt="" />
              <div>
                <p className={styles.meta}>
                  {post.job} · {post.city}
                </p>
                <p className={styles.text}>{post.text}</p>
                {post.tags.length > 0 ? <p className={styles.tags}>{post.tags.join(' ')}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
