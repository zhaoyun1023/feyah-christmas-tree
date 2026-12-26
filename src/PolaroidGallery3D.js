import { useMemo, useRef, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { easing } from 'maath'
import { PHOTOS } from './photosData'

const PHOTO_WINDOW_W = 0.44
const PHOTO_WINDOW_H = 0.52
const TARGET_ASPECT = PHOTO_WINDOW_W / PHOTO_WINDOW_H

function configureCoverTexture(sourceTex, width, height, index) {
  const tex = sourceTex.clone()
  tex.needsUpdate = true
  if ('colorSpace' in tex && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace
  } else if ('encoding' in tex && THREE.sRGBEncoding) {
    tex.encoding = THREE.sRGBEncoding
  }
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping

  const imgAspect = width / height
  if (imgAspect > TARGET_ASPECT) {
    const repeatX = TARGET_ASPECT / imgAspect
    tex.repeat.set(repeatX, 1)
    tex.offset.set((1 - repeatX) * 0.5, 0)
  } else {
    const repeatY = imgAspect / TARGET_ASPECT
    tex.repeat.set(1, repeatY)
    // Keep faces nicely framed for portraits; center the 3-panel collage (#15) on the middle swing scene
    const verticalBias = index === 14 ? 0.5 : 0.64
    tex.offset.set(0, (1 - repeatY) * verticalBias)
  }
  return tex
}

function PolaroidCard({ photo, index, total, texture, inside, onSelectPhoto, isMobile }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const pointerDownPos = useRef({ x: 0, y: 0 })

  const configuredTex = useMemo(
    () => configureCoverTexture(texture, photo.width, photo.height, index),
    [texture, photo.width, photo.height, index]
  )

  useEffect(() => {
    return () => {
      configuredTex.dispose()
    }
  }, [configuredTex])

  useEffect(() => {
    if (!isMobile) {
      document.body.style.cursor = hovered ? 'pointer' : 'auto'
    }
    return () => {
      if (!isMobile) document.body.style.cursor = 'auto'
    }
  }, [hovered, isMobile])

  const layout = useMemo(() => {
    const angle = (index / total) * Math.PI * 2
    const tier = index % 2 === 0 ? 1 : -1

    // Outside the crystal snow globe: staggered luxury double-halo
    const outsideRadius = (isMobile ? 1.82 : 1.98) + (index % 2) * 0.3
    const outsideY = 0.24 + Math.sin(angle * 2.5) * 0.48 + tier * 0.15

    // Inside the snow globe: grand 360° panoramic floating photo gallery amidst aurora & fireworks
    const insideRadius = isMobile ? 3.55 : 3.9
    const insideY = 0.62 + Math.sin(angle * 3) * 0.52

    const tiltZ = ((index % 5) - 2) * 0.045
    const bobPhase = index * 0.85

    return { angle, outsideRadius, outsideY, insideRadius, insideY, tiltZ, bobPhase }
  }, [index, total, isMobile])

  const targetPos = useMemo(() => new THREE.Vector3(), [])
  const targetScale = useMemo(() => new THREE.Vector3(1, 1, 1), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const orbitAngle = layout.angle + t * (inside ? 0.06 : 0.085)
    const bob = Math.sin(t * 1.15 + layout.bobPhase) * (inside ? 0.025 : 0.06)

    const r = inside ? layout.insideRadius : layout.outsideRadius
    const y = (inside ? layout.insideY : layout.outsideY) + bob

    targetPos.set(Math.cos(orbitAngle) * r, y, Math.sin(orbitAngle) * r)
    easing.damp3(groupRef.current.position, targetPos, 0.35, delta)

    const baseScale = inside ? (isMobile ? 0.95 : 1.08) : isMobile ? 0.8 : 0.92
    const s = hovered ? baseScale * 1.16 : baseScale
    targetScale.set(s, s, s)
    easing.damp3(groupRef.current.scale, targetScale, 0.2, delta)

    if (inside) {
      // Face inward toward viewer inside the snow globe
      lookTarget.set(0, y, 0)
    } else {
      // Face outward so orbiting viewers always see the front of approaching Polaroids
      lookTarget.set(Math.cos(orbitAngle) * (r + 5), y + 0.15, Math.sin(orbitAngle) * (r + 5))
    }
    groupRef.current.lookAt(lookTarget)
    groupRef.current.rotateZ(layout.tiltZ)
  })

  return (
    <group
      ref={groupRef}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={(e) => {
        e.stopPropagation()
        setHovered(false)
      }}
      onPointerDown={(e) => {
        e.stopPropagation()
        pointerDownPos.current = { x: e.clientX, y: e.clientY }
      }}
      onClick={(e) => {
        e.stopPropagation()
        const dx = e.clientX - pointerDownPos.current.x
        const dy = e.clientY - pointerDownPos.current.y
        if (Math.hypot(dx, dy) < 10) {
          onSelectPhoto(index)
        }
      }}
    >
      {/* Golden luxury halo trim */}
      <mesh position={[0, 0, -0.004]}>
        <boxGeometry args={[0.525, 0.665, 0.012]} />
        <meshStandardMaterial
          color="#f0cd78"
          metalness={0.75}
          roughness={0.25}
          emissive="#d99b32"
          emissiveIntensity={hovered ? 1.15 : 0.35}
        />
      </mesh>

      {/* Cream Polaroid paper body */}
      <mesh>
        <boxGeometry args={[0.5, 0.64, 0.016]} />
        <meshStandardMaterial
          color="#fbf7ef"
          roughness={0.55}
          metalness={0.05}
        />
      </mesh>

      {/* Front Photo */}
      <mesh position={[0, 0.042, 0.01]}>
        <planeGeometry args={[PHOTO_WINDOW_W, PHOTO_WINDOW_H]} />
        <meshBasicMaterial map={configuredTex} color="#e8e8e8" />
      </mesh>

      {/* Subtle golden festive back panel so 360° angles look finished */}
      <mesh position={[0, 0, -0.011]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.45, 0.58]} />
        <meshStandardMaterial
          color="#5c1524"
          roughness={0.45}
          metalness={0.35}
        />
      </mesh>

      {/* Sparkling golden top pin */}
      <mesh position={[0, 0.33, 0.008]}>
        <sphereGeometry args={[0.022, 12, 12]} />
        <meshStandardMaterial
          color="#ffe6a3"
          emissive="#ffca64"
          emissiveIntensity={hovered ? 2.2 : 1.1}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  )
}

function GoldenStardust({ count }) {
  const pointsRef = useRef()

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 4.4
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.75 + 0.2
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }
    return arr
  }, [count])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y += delta * 0.03
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.06
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.038}
        color="#ffe29c"
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export default function PolaroidGallery3D({ inside, onSelectPhoto, isMobile }) {
  const urls = useMemo(() => PHOTOS.map((p) => (isMobile ? p.thumb : p.src)), [isMobile])
  const textures = useTexture(urls)

  return (
    <group>
      <GoldenStardust count={isMobile ? 160 : 320} />
      {PHOTOS.map((photo, index) => (
        <PolaroidCard
          key={photo.id}
          photo={photo}
          index={index}
          total={PHOTOS.length}
          texture={textures[index]}
          inside={inside}
          onSelectPhoto={onSelectPhoto}
          isMobile={isMobile}
        />
      ))}
    </group>
  )
}
