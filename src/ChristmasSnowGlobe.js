import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { easing } from 'maath'
import gsap from 'gsap'
import { asset } from './photosData'

const EPIC_URL = asset('/epic.jpg')

function createPlaqueTexture(label) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 160
  const ctx = canvas.getContext('2d')

  const grad = ctx.createLinearGradient(0, 0, 512, 160)
  grad.addColorStop(0, '#c89232')
  grad.addColorStop(0.5, '#fae19c')
  grad.addColorStop(1, '#b87f24')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 160)

  ctx.strokeStyle = 'rgba(72, 34, 8, 0.55)'
  ctx.lineWidth = 6
  ctx.strokeRect(14, 14, 484, 132)

  ctx.fillStyle = '#3b1c07'
  ctx.font = '700 72px Georgia, "Times New Roman", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, 256, 84)

  const tex = new THREE.CanvasTexture(canvas)
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createMidnightGradientTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const grad = ctx.createLinearGradient(0, 0, 0, 512)
  grad.addColorStop(0, '#020714')
  grad.addColorStop(0.45, '#071730')
  grad.addColorStop(0.75, '#0d2647')
  grad.addColorStop(1, '#040c1a')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 64, 512)

  const tex = new THREE.CanvasTexture(canvas)
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function createGreetingBannerTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, 1024, 512)

  const glow = ctx.createRadialGradient(512, 240, 20, 512, 240, 410)
  glow.addColorStop(0, 'rgba(255, 215, 120, 0.32)')
  glow.addColorStop(0.55, 'rgba(130, 24, 54, 0.16)')
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 1024, 512)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  ctx.shadowColor = 'rgba(255, 196, 76, 0.95)'
  ctx.shadowBlur = 28
  ctx.fillStyle = '#fff9e6'
  ctx.font = '700 98px "DancingScriptCustom", Georgia, serif'
  ctx.fillText('Feyah', 512, 148)
  ctx.font = '700 88px "DancingScriptCustom", Georgia, serif'
  ctx.fillText('Merry Christmas', 512, 250)

  ctx.shadowBlur = 12
  ctx.fillStyle = 'rgba(255, 242, 210, 0.96)'
  ctx.font = '500 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
  ctx.fillText('愿这个冬天的每一场雪与烟花，都为你温柔闪耀', 512, 355)

  ctx.fillStyle = 'rgba(255, 218, 145, 0.88)'
  ctx.font = '600 22px Georgia, serif'
  ctx.fillText('✦  Welcome Inside Your Christmas World  ✦', 512, 416)

  const tex = new THREE.CanvasTexture(canvas)
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function MidnightStars({ count, visible }) {
  const pointsRef = useRef()

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#d4ebff'),
      new THREE.Color('#ffe8b5'),
      new THREE.Color('#b6d6ff')
    ]
    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 18
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi)
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      const c = palette[i % palette.length]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [count])

  useFrame((_, delta) => {
    if (pointsRef.current && visible) {
      pointsRef.current.rotation.y += delta * 0.015
    }
  })

  return (
    <points ref={pointsRef} visible={visible}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.22}
        vertexColors
        transparent
        opacity={0.92}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function Fireworks3D({ active, isMobile }) {
  const burstsCount = isMobile ? 5 : 7
  const particlesPerBurst = isMobile ? 55 : 90
  const total = burstsCount * particlesPerBurst

  const pointsRef = useRef()
  const palette = useMemo(
    () => [
      new THREE.Color('#ffda6b'),
      new THREE.Color('#ff5478'),
      new THREE.Color('#6ef2ff'),
      new THREE.Color('#ff9cf0'),
      new THREE.Color('#7dffb3'),
      new THREE.Color('#ffb347')
    ],
    []
  )

  const stateRef = useMemo(() => {
    const bursts = []
    for (let b = 0; b < burstsCount; b++) {
      const angle = (b / burstsCount) * Math.PI * 2 + Math.random() * 0.6
      const dist = 5.5 + Math.random() * 4.5
      const center = new THREE.Vector3(
        Math.cos(angle) * dist,
        2.0 + Math.random() * 2.8,
        Math.sin(angle) * dist
      )
      const dirs = []
      for (let p = 0; p < particlesPerBurst; p++) {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const speed = 1.6 + Math.random() * 2.4
        dirs.push(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed,
          Math.sin(phi) * Math.sin(theta) * speed
        )
      }
      bursts.push({
        center,
        dirs,
        age: (b / burstsCount) * 2.4,
        life: 2.1 + Math.random() * 0.9,
        color: palette[b % palette.length]
      })
    }
    return bursts
  }, [burstsCount, particlesPerBurst, palette])

  const { positions, colors } = useMemo(() => {
    return {
      positions: new Float32Array(total * 3),
      colors: new Float32Array(total * 3)
    }
  }, [total])

  useFrame((_, delta) => {
    if (!active || !pointsRef.current) return
    const posAttr = pointsRef.current.geometry.attributes.position
    const colAttr = pointsRef.current.geometry.attributes.color
    const posArr = posAttr.array
    const colArr = colAttr.array

    for (let b = 0; b < burstsCount; b++) {
      const burst = stateRef[b]
      burst.age += delta
      if (burst.age >= burst.life) {
        burst.age = 0
        const angle = Math.random() * Math.PI * 2
        const dist = 5.0 + Math.random() * 5.0
        burst.center.set(Math.cos(angle) * dist, 1.8 + Math.random() * 3.0, Math.sin(angle) * dist)
        burst.color = palette[Math.floor(Math.random() * palette.length)]
      }

      const t = burst.age
      const progress = t / burst.life
      const fade = Math.max(0, 1 - progress * progress)
      const drag = 1 - Math.exp(-t * 1.45)

      for (let p = 0; p < particlesPerBurst; p++) {
        const idx = (b * particlesPerBurst + p) * 3
        const dIdx = p * 3
        posArr[idx] = burst.center.x + burst.dirs[dIdx] * drag * 1.35
        posArr[idx + 1] = burst.center.y + burst.dirs[dIdx + 1] * drag * 1.35 - 0.55 * t * t
        posArr[idx + 2] = burst.center.z + burst.dirs[dIdx + 2] * drag * 1.35

        colArr[idx] = burst.color.r * fade
        colArr[idx + 1] = burst.color.g * fade
        colArr[idx + 2] = burst.color.b * fade
      }
    }

    posAttr.needsUpdate = true
    colAttr.needsUpdate = true
  })

  return (
    <points ref={pointsRef} visible={active} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={total} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={total} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={isMobile ? 0.24 : 0.2}
        vertexColors
        transparent
        opacity={0.96}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function RisingMagicEmbers({ active, count }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 0.6 + Math.random() * 4.5
      const a = Math.random() * Math.PI * 2
      arr[i * 3] = Math.cos(a) * r
      arr[i * 3 + 1] = -1.2 + Math.random() * 4.5
      arr[i * 3 + 2] = Math.sin(a) * r
    }
    return arr
  }, [count])

  useFrame((_, delta) => {
    if (!active || !ref.current) return
    const attr = ref.current.geometry.attributes.position
    const arr = attr.array
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      arr[i3 + 1] += delta * 0.42
      if (arr[i3 + 1] > 3.4) arr[i3 + 1] = -1.2
    }
    attr.needsUpdate = true
    ref.current.rotation.y += delta * 0.08
  })

  return (
    <points ref={ref} visible={active}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        color="#ffdf8a"
        transparent
        opacity={0.88}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function TreeInsideGlobe({ isMobile, inside }) {
  const groupRef = useRef()
  const starRef = useRef()
  const lightsRef = useRef()

  const { lightPositions, lightColors } = useMemo(() => {
    const count = isMobile ? 180 : 300
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#ffe599'),
      new THREE.Color('#ffbe55'),
      new THREE.Color('#ff5e78'),
      new THREE.Color('#fff9e6'),
      new THREE.Color('#9be7ff')
    ]

    for (let i = 0; i < count; i++) {
      const t = i / count
      const y = 0.06 + t * 1.18
      const maxR = (1 - t * 0.92) * 0.48
      const angle = t * Math.PI * 14 + (i % 3) * 0.35
      const r = maxR + 0.025
      positions[i * 3] = Math.cos(angle) * r
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = Math.sin(angle) * r

      const c = palette[i % palette.length]
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    return { lightPositions: positions, lightColors: colors }
  }, [isMobile])

  const ornaments = useMemo(() => {
    const items = []
    const colors = ['#d9233f', '#f4c762', '#ff6b8b', '#7be3ff', '#ffe299']
    const count = 26
    for (let i = 0; i < count; i++) {
      const t = 0.1 + (i / count) * 0.78
      const y = 0.08 + t * 1.12
      const r = (1 - t * 0.9) * 0.45
      const angle = i * 2.39996
      items.push({
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        color: colors[i % colors.length],
        size: 0.03 + (i % 3) * 0.008
      })
    }
    return items
  }, [])

  const gifts = useMemo(
    () => [
      { pos: [-0.28, 0.07, 0.24], size: [0.15, 0.12, 0.15], color: '#b51d38', ribbon: '#f5cf74', rotY: 0.4 },
      { pos: [0.3, 0.06, 0.2], size: [0.13, 0.1, 0.13], color: '#1b5e43', ribbon: '#ffd87a', rotY: -0.5 },
      { pos: [0.05, 0.065, 0.36], size: [0.14, 0.11, 0.12], color: '#d49a3a', ribbon: '#8f1328', rotY: 0.25 },
      { pos: [-0.26, 0.06, -0.22], size: [0.14, 0.1, 0.14], color: '#2b4f8c', ribbon: '#ffe29c', rotY: 0.8 },
      { pos: [0.24, 0.07, -0.24], size: [0.15, 0.12, 0.13], color: '#9c1b3b', ribbon: '#fff0c2', rotY: -0.3 }
    ],
    []
  )

  const targetScale = useMemo(() => new THREE.Vector3(1, 1, 1), [])
  const targetPos = useMemo(() => new THREE.Vector3(0, -0.52, 0), [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (groupRef.current) {
      const s = inside ? 1.55 : 1.0
      targetScale.set(s, s, s)
      easing.damp3(groupRef.current.scale, targetScale, 0.35, delta)
      targetPos.set(0, inside ? -1.15 : -0.52, 0)
      easing.damp3(groupRef.current.position, targetPos, 0.35, delta)
    }
    if (starRef.current) {
      starRef.current.rotation.y += delta * 0.95
      const pulse = 1 + Math.sin(t * 3.4) * 0.1
      starRef.current.scale.setScalar(pulse)
    }
    if (lightsRef.current) {
      lightsRef.current.rotation.y += delta * 0.16
    }
  })

  return (
    <group ref={groupRef} position={[0, -0.52, 0]}>
      <mesh position={[0, -0.02, 0]} scale={[1, 0.28, 1]}>
        <sphereGeometry args={[0.92, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e8f3ff" roughness={0.65} metalness={0.05} />
      </mesh>

      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.055, 0.085, 0.28, 12]} />
        <meshStandardMaterial color="#4e2f1e" roughness={0.9} />
      </mesh>

      {[
        { y: 0.34, r: 0.5, h: 0.44, color: '#0d4a30' },
        { y: 0.56, r: 0.42, h: 0.4, color: '#11583a' },
        { y: 0.77, r: 0.34, h: 0.36, color: '#156744' },
        { y: 0.96, r: 0.25, h: 0.32, color: '#1a754e' },
        { y: 1.13, r: 0.16, h: 0.26, color: '#218459' }
      ].map((tier, idx) => (
        <mesh key={idx} position={[0, tier.y, 0]}>
          <coneGeometry args={[tier.r, tier.h, 16]} />
          <meshStandardMaterial
            color={tier.color}
            roughness={0.65}
            metalness={0.08}
            emissive="#07281a"
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}

      <points ref={lightsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={lightPositions.length / 3}
            array={lightPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={lightColors.length / 3}
            array={lightColors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.058 : 0.048}
          vertexColors
          transparent
          opacity={0.96}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {ornaments.map((o, idx) => (
        <mesh key={idx} position={o.pos}>
          <sphereGeometry args={[o.size, 12, 12]} />
          <meshStandardMaterial
            color={o.color}
            metalness={0.75}
            roughness={0.2}
            emissive={o.color}
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}

      <group ref={starRef} position={[0, 1.31, 0]}>
        <mesh>
          <octahedronGeometry args={[0.105, 0]} />
          <meshStandardMaterial
            color="#fff2b2"
            emissive="#ffca4b"
            emissiveIntensity={2.3}
            metalness={0.5}
            roughness={0.15}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <octahedronGeometry args={[0.082, 0]} />
          <meshStandardMaterial
            color="#fff9db"
            emissive="#ffd970"
            emissiveIntensity={2.3}
          />
        </mesh>
      </group>
      <pointLight position={[0, 1.35, 0]} intensity={inside ? 3.8 : 2.4} distance={4.5} color="#ffd77a" />

      {gifts.map((g, idx) => (
        <group key={idx} position={g.pos} rotation={[0, g.rotY, 0]}>
          <mesh>
            <boxGeometry args={g.size} />
            <meshStandardMaterial color={g.color} roughness={0.4} metalness={0.15} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] + 0.008, g.size[1] + 0.008, g.size[2] * 0.22]} />
            <meshStandardMaterial color={g.ribbon} metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] * 0.22, g.size[1] + 0.008, g.size[2] + 0.008]} />
            <meshStandardMaterial color={g.ribbon} metalness={0.6} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function AmbientSnow({ count, radius, height, yOffset, speed, size = 0.048 }) {
  const pointsRef = useRef()

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const sd = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * radius
      const theta = Math.random() * Math.PI * 2
      pos[i * 3] = Math.cos(theta) * r
      pos[i * 3 + 1] = (Math.random() - 0.5) * height + yOffset
      pos[i * 3 + 2] = Math.sin(theta) * r
      sd[i * 2] = 0.5 + Math.random() * 0.9
      sd[i * 2 + 1] = Math.random() * Math.PI * 2
    }
    return { positions: pos, seeds: sd }
  }, [count, radius, height, yOffset])

  useFrame((state, delta) => {
    if (!pointsRef.current) return
    const attr = pointsRef.current.geometry.attributes.position
    const arr = attr.array
    const t = state.clock.elapsedTime
    const minY = yOffset - height * 0.5
    const maxY = yOffset + height * 0.5

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const sp = seeds[i * 2]
      const phase = seeds[i * 2 + 1]
      arr[i3 + 1] -= delta * speed * sp
      arr[i3] += Math.sin(t * 0.7 + phase) * delta * 0.08
      if (arr[i3 + 1] < minY) {
        arr[i3 + 1] = maxY
      }
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        color="#ffffff"
        transparent
        opacity={0.88}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

export default function ChristmasSnowGlobe({ inside, isMobile }) {
  const auroraTexture = useTexture(EPIC_URL)
  const auroraMatRef = useRef()
  const greetingRef = useRef()
  const { camera } = useThree()

  const configuredAuroraTex = useMemo(() => {
    const tex = auroraTexture.clone()
    tex.needsUpdate = true
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [auroraTexture])

  const midnightTex = useMemo(() => createMidnightGradientTexture(), [])
  const plaqueTex = useMemo(() => createPlaqueTexture('FEYAH'), [])
  const bannerTex = useMemo(() => createGreetingBannerTexture(), [])

  useEffect(() => {
    let cancelled = false
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return
        const fresh = createGreetingBannerTexture()
        bannerTex.image = fresh.image
        bannerTex.needsUpdate = true
      })
    }
    return () => {
      cancelled = true
      configuredAuroraTex.dispose()
      midnightTex.dispose()
      plaqueTex.dispose()
      bannerTex.dispose()
    }
  }, [configuredAuroraTex, midnightTex, plaqueTex, bannerTex])

  useEffect(() => {
    if (inside) {
      // Dive INTO the magical aurora village world facing the towering Christmas tree & fireworks
      gsap.to(camera.position, {
        x: 0.15,
        y: 0.65,
        z: isMobile ? 2.85 : 2.45,
        duration: 1.5,
        ease: 'power3.inOut'
      })
    } else {
      // Pull back into the quiet starry midnight sky to admire the crystal snow globe & orbiting photos
      const dist = isMobile ? 4.65 : 3.8
      gsap.to(camera.position, {
        x: dist * 0.68,
        y: 0.45,
        z: dist * 0.75,
        duration: 1.5,
        ease: 'power3.inOut'
      })
    }

    gsap.to(camera, {
      fov: inside ? (isMobile ? 74 : 68) : isMobile ? 50 : 45,
      duration: 1.35,
      ease: 'power2.inOut',
      onUpdate: () => camera.updateProjectionMatrix()
    })
  }, [inside, isMobile, camera])

  useFrame((_, delta) => {
    if (auroraMatRef.current) {
      easing.damp(auroraMatRef.current, 'opacity', inside ? 1 : 0, 0.35, delta)
    }
    if (greetingRef.current) {
      greetingRef.current.lookAt(camera.position)
      easing.damp(greetingRef.current.material, 'opacity', inside ? 0.98 : 0, 0.3, delta)
    }
  })

  return (
    <group>
      {/* WORLD 1 (OUTSIDE): Deep Midnight Starry Winter Sky */}
      <mesh visible={!inside}>
        <sphereGeometry args={[46, 24, 24]} />
        <meshBasicMaterial map={midnightTex} side={THREE.BackSide} />
      </mesh>
      <MidnightStars count={isMobile ? 420 : 750} visible={!inside} />

      {/* WORLD 2 (INSIDE): Vivid 360° Northern Lights & Snowy Christmas Village Panorama */}
      <mesh rotation={[0, -Math.PI * 0.55, 0]} visible={inside}>
        <sphereGeometry args={[40, 32, 24]} />
        <meshBasicMaterial
          ref={auroraMatRef}
          map={configuredAuroraTex}
          side={THREE.BackSide}
          transparent
          opacity={0}
        />
      </mesh>

      {/* REAL 3D Colorful Exploding Fireworks + Rising Golden Embers inside the globe */}
      <Fireworks3D active={inside} isMobile={isMobile} />
      <RisingMagicEmbers active={inside} count={isMobile ? 90 : 160} />

      {/* Winter Snowfall — heavier and more magical when inside the aurora village */}
      <AmbientSnow
        count={inside ? (isMobile ? 280 : 520) : isMobile ? 120 : 220}
        radius={inside ? 9 : 8}
        height={8}
        yOffset={0.7}
        speed={inside ? 0.58 : 0.28}
        size={inside ? 0.062 : 0.042}
      />

      {/* Centerpiece Crystal Snow Globe & Christmas Tree */}
      <group position={[0, 0.15, 0]}>
        <TreeInsideGlobe isMobile={isMobile} inside={inside} />

        {/* Inside-globe swirling snow */}
        {!inside && (
          <AmbientSnow
            count={isMobile ? 130 : 240}
            radius={0.95}
            height={1.6}
            yOffset={0.22}
            speed={0.28}
            size={0.04}
          />
        )}

        {/* Floating Glowing Greeting Banner high above the tree when inside */}
        <mesh ref={greetingRef} position={[0, 1.52, -0.55]} visible={inside}>
          <planeGeometry args={[2.3, 1.15]} />
          <meshBasicMaterial
            map={bannerTex}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {/* Glass Dome & Luxury Pedestal (only in Outside Snow Globe view) */}
        <group visible={!inside}>
          {/* Inner subtle aurora hint inside the glass sphere */}
          <mesh position={[0, 0.16, 0]} rotation={[0, -Math.PI * 0.55, 0]}>
            <sphereGeometry args={[1.14, 28, 20]} />
            <meshBasicMaterial
              map={configuredAuroraTex}
              side={THREE.BackSide}
              transparent
              opacity={0.32}
              depthWrite={false}
            />
          </mesh>

          {/* Crystal Glass Sphere */}
          <mesh position={[0, 0.16, 0]}>
            <sphereGeometry args={[1.18, 36, 36]} />
            <meshPhysicalMaterial
              color="#d8f0ff"
              transparent
              opacity={0.22}
              roughness={0.08}
              metalness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.08}
              depthWrite={false}
            />
          </mesh>

          {/* Champagne-gold equatorial collar */}
          <mesh position={[0, -0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.92, 0.034, 16, 48]} />
            <meshStandardMaterial
              color="#f3d285"
              metalness={0.85}
              roughness={0.2}
              emissive="#8a5a14"
              emissiveIntensity={0.38}
            />
          </mesh>

          {/* Luxury Burgundy Velvet Pedestal */}
          <mesh position={[0, -0.92, 0]}>
            <cylinderGeometry args={[0.92, 1.06, 0.44, 40]} />
            <meshStandardMaterial color="#521020" roughness={0.35} metalness={0.35} />
          </mesh>

          {/* Lower Gold Pedestal Rim */}
          <mesh position={[0, -1.14, 0]}>
            <cylinderGeometry args={[1.08, 1.14, 0.09, 40]} />
            <meshStandardMaterial
              color="#e6be6a"
              metalness={0.82}
              roughness={0.22}
              emissive="#6d460e"
              emissiveIntensity={0.25}
            />
          </mesh>

          {/* Front Engraved Gold "FEYAH" Nameplate */}
          <mesh position={[0, -0.92, 1.01]} rotation={[-0.12, 0, 0]}>
            <planeGeometry args={[0.66, 0.2]} />
            <meshStandardMaterial map={plaqueTex} metalness={0.55} roughness={0.28} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
