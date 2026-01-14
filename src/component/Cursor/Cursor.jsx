import { useEffect, useRef } from 'react'
import './Cursor.css'

const RING_RADIUS = 15    // half ring size
const DOT_RADIUS = 3      // half dot size
const RING_LERP = 0.07    // ring smooth follow
const DOT_LERP = 0.3      // increased dot follow speed
const RING_TO_DOT_RATIO = 0.8  // how much of the ring's radius the dot can use

const Cursor = () => {
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  const mouse = useRef({ x: 0, y: 0 })
  const ring = useRef({ x: 0, y: 0 })
  const dot = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMouseMove = (e) => {
      mouse.current.x = e.clientX
      mouse.current.y = e.clientY
    }

    window.addEventListener('mousemove', onMouseMove)

    const animate = () => {
      // --- Ring lerp ---
      ring.current.x += (mouse.current.x - ring.current.x) * RING_LERP
      ring.current.y += (mouse.current.y - ring.current.y) * RING_LERP

      if (ringRef.current) {
        ringRef.current.style.left = `${ring.current.x - RING_RADIUS}px`
        ringRef.current.style.top  = `${ring.current.y - RING_RADIUS}px`
      }

      // Calculate vector from ring center to mouse
      const dx = mouse.current.x - ring.current.x
      const dy = mouse.current.y - ring.current.y
      const distance = Math.hypot(dx, dy)
      
      // Calculate max distance dot can be from ring center
      const maxDotDistance = (RING_RADIUS - DOT_RADIUS) * RING_TO_DOT_RATIO
      
      // Calculate target position for dot
      let targetX, targetY
      
      if (distance > 0) {
        // Calculate the dot's target position
        // The dot will try to reach the mouse position, but is constrained by maxDotDistance
        const targetDistance = Math.min(distance, maxDotDistance)
        targetX = ring.current.x + (dx / distance) * targetDistance
        targetY = ring.current.y + (dy / distance) * targetDistance
      } else {
        // If distance is 0 (unlikely), just use ring center
        targetX = ring.current.x
        targetY = ring.current.y
      }

      // --- Dot lerp toward target ---
      dot.current.x += (targetX - dot.current.x) * DOT_LERP
      dot.current.y += (targetY - dot.current.y) * DOT_LERP

      if (dotRef.current) {
        dotRef.current.style.left = `${dot.current.x - DOT_RADIUS}px`
        dotRef.current.style.top  = `${dot.current.y - DOT_RADIUS}px`
      }

      requestAnimationFrame(animate)
    }

    animate()

    return () => window.removeEventListener('mousemove', onMouseMove)
  }, [])

  return (
    <>
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </>
  )
}

export default Cursor
