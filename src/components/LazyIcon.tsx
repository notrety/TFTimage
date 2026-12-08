import { useEffect, useRef, useState } from 'react'

/** Attribute marking the scroll container that LazyIcon measures visibility against. */
export const SCROLL_ROOT_ATTR = 'data-lazy-root'

/**
 * Image that only sets its src once it scrolls near the visible part of its scroll
 * container. Native loading="lazy" loads far ahead inside scroll containers, which
 * fetched hundreds of icons up front.
 */
export default function LazyIcon({ src }: { src: string }) {
  const ref = useRef<HTMLImageElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { root: el.closest(`[${SCROLL_ROOT_ATTR}]`), rootMargin: '200px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <img
      ref={ref}
      src={visible ? src : undefined}
      alt=""
      decoding="async"
      draggable={false}
      className="h-full w-full object-cover"
    />
  )
}
