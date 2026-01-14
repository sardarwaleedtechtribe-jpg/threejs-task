import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function CameraParallax() {
  const { camera } = useThree()

  // Scroll tracking
  const scrollProgress = useRef(0)
  const targetScrollProgress = useRef(0)

  const scrollSpeed = 0.0005

  // Spiral configuration
  const config = {
    startRadius: 8,
    endRadius: 12,
    startHeight: 3,
    endHeight: 6,
    maxAngle: (420 / 360) * Math.PI ,
    targetLookAt: new THREE.Vector3(-2, 0, 0)
  }

  // Parallax
  const parallaxStrength = 0.6
  const smoothingFactor = 0.05

  const targetPosition = useRef(new THREE.Vector3())
  const spiralPosition = useRef(new THREE.Vector3())

  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight
      const progress = totalHeight > 0 ? window.scrollY / totalHeight : 0
      
      targetScrollProgress.current = Math.max(0, Math.min(1, progress))
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    // Initial call to set position
    handleScroll()
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useFrame(({ mouse }) => {
    // Smooth scroll
    scrollProgress.current = THREE.MathUtils.lerp(
      scrollProgress.current,
      targetScrollProgress.current,
      0.05
    )

    // Base spiral
    const baseAngle = scrollProgress.current * config.maxAngle

    const finalAngle = baseAngle

    const radius = THREE.MathUtils.lerp(
      config.startRadius,
      config.endRadius,
      scrollProgress.current
    )

    const height = THREE.MathUtils.lerp(
      config.startHeight,
      config.endHeight,
      scrollProgress.current
    )

    spiralPosition.current.set(
      Math.sin(finalAngle) * radius,
      height,
      Math.cos(finalAngle) * radius
    )

    // Parallax
    const offsetX = -mouse.x * parallaxStrength * 2.5
    const offsetY = mouse.y * parallaxStrength * 0.6

    targetPosition.current.set(
      spiralPosition.current.x + offsetX,
      spiralPosition.current.y + offsetY,
      spiralPosition.current.z
    )

    camera.position.lerp(targetPosition.current, smoothingFactor)
    camera.lookAt(config.targetLookAt)
  })

  return null
}
