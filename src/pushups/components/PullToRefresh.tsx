import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import '../../styles/pushups/pull-to-refresh.css'

const PULL_THRESHOLD = 70
const MAX_PULL = 110

type PullToRefreshProps = {
  onRefresh: () => void | Promise<void>
  children: ReactNode
}

function PullToRefresh({ onRefresh, children }: PullToRefreshProps) {
  const [pullDistance, setPullDistance] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const startYRef = useRef<number | null>(null)
  const draggingRef = useRef(false)
  const pullDistanceRef = useRef(0)
  const isRefreshingRef = useRef(false)

  useEffect(() => {
    isRefreshingRef.current = isRefreshing
  }, [isRefreshing])

  useEffect(() => {
    function updatePullDistance(value: number) {
      pullDistanceRef.current = value
      setPullDistance(value)
    }

    function handleTouchStart(event: TouchEvent) {
      if (window.scrollY > 0 || isRefreshingRef.current) return
      startYRef.current = event.touches[0].clientY
      draggingRef.current = true
    }

    function handleTouchMove(event: TouchEvent) {
      if (!draggingRef.current || startYRef.current === null) return
      const delta = event.touches[0].clientY - startYRef.current
      if (delta <= 0 || window.scrollY > 0) {
        draggingRef.current = false
        updatePullDistance(0)
        return
      }
      event.preventDefault()
      updatePullDistance(Math.min(delta, MAX_PULL))
    }

    async function handleTouchEnd() {
      if (!draggingRef.current) return
      draggingRef.current = false
      startYRef.current = null

      if (pullDistanceRef.current >= PULL_THRESHOLD && !isRefreshingRef.current) {
        isRefreshingRef.current = true
        setIsRefreshing(true)
        updatePullDistance(PULL_THRESHOLD)
        try {
          await onRefresh()
        } finally {
          isRefreshingRef.current = false
          setIsRefreshing(false)
          updatePullDistance(0)
        }
      } else {
        updatePullDistance(0)
      }
    }

    window.addEventListener('touchstart', handleTouchStart, { passive: true })
    window.addEventListener('touchmove', handleTouchMove, { passive: false })
    window.addEventListener('touchend', handleTouchEnd)
    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchmove', handleTouchMove)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [onRefresh])

  const indicatorProgress = Math.min(pullDistance / PULL_THRESHOLD, 1)

  return (
    <div className="pull-to-refresh">
      <div
        className={`pull-to-refresh__indicator${isRefreshing ? ' pull-to-refresh__indicator--active' : ''}`}
        style={{
          height: pullDistance ? `${pullDistance}px` : 0,
          opacity: indicatorProgress,
        }}
        aria-hidden={pullDistance === 0 && !isRefreshing}
      >
        <span
          className={`pull-to-refresh__spinner${isRefreshing ? ' pull-to-refresh__spinner--spinning' : ''}`}
          style={!isRefreshing ? { transform: `rotate(${indicatorProgress * 180}deg)` } : undefined}
        />
        <span className="pull-to-refresh__label">
          {isRefreshing ? 'Refreshing…' : pullDistance >= PULL_THRESHOLD ? 'Release to refresh' : 'Pull to refresh'}
        </span>
      </div>
      <div
        className="pull-to-refresh__content"
        style={{ transform: pullDistance ? `translateY(${pullDistance}px)` : undefined }}
      >
        {children}
      </div>
    </div>
  )
}

export default PullToRefresh
