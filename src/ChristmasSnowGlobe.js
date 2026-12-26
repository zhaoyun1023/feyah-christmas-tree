import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { easing } from 'maath'
import gsap from 'gsap'
import FireWorks from './FireWorks'
import { asset } from './photosData'

const EPIC_URL = asset('/epic.jpg')

function createPlaqueTexture(label) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 160
  const ctx = canvas.getContext('2d')

  // Brushed champagne-gold metallic gradient plate
  const grad = ctx.createLinearGradient(0, 0, 512, 160)
  grad.addColorStop(0, '#c89232')
  grad.addColorStop(0.5, '#fae19c')
  grad.addColorStop(1, '#b87f24')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 160)

  // Inner engraved border
  ctx.strokeStyle = 'rgba(72, 34, 8, 0.55)'
  ctx.lineWidth = 6
  ctx.strokeRect(14, 14, 484, 132)

  // Engraved dark bronze lettering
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

function createGreetingBannerTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')

  ctx.clearRect(0, 0, 1024, 512)

  // Soft warm glow behind text
  const glow = ctx.createRadialGradient(512, 240, 20, 512, 240, 380)
  glow.addColorStop(0, 'rgba(255, 224, 150, 0.24)')
  glow.addColorStop(1, 'rgba(255, 224, 150, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 1024, 512)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Headline
  ctx.shadowColor = 'rgba(255, 200, 90, 0.85)'
  ctx.shadowBlur = 24
  ctx.fillStyle = '#fff7e0'
  ctx.font = '700 92px "DancingScriptCustom", Georgia, serif'
  ctx.fillText('Feyah', 512, 155)
  ctx.font = '700 84px "DancingScriptCustom", Georgia, serif'
  ctx.fillText('Merry Christmas', 512, 255)

  // Subtitle
  ctx.shadowBlur = 10
  ctx.fillStyle = 'rgba(255, 238, 198, 0.92)'
  ctx.font = '400 28px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
  ctx.fillText('愿这个冬天的每一场雪与星光，都为你温柔闪耀', 512, 355)

  ctx.fillStyle = 'rgba(255, 218, 145, 0.82)'
  ctx.font = '600 22px Georgia, serif'
  ctx.fillText('✦  Special Christmas Edition · For Feyah  ✦', 512, 412)

  const tex = new THREE.CanvasTexture(canvas)
  if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}

function TreeInsideGlobe({ isMobile }) {
  const starRef = useRef()
  const lightsRef = useRef()

  const { lightPositions, lightColors } = useMemo(() => {
    const count = isMobile ? 160 : 280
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

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (starRef.current) {
      starRef.current.rotation.y += delta * 0.9
      const pulse = 1 + Math.sin(t * 3.2) * 0.08
      starRef.current.scale.setScalar(pulse)
    }
    if (lightsRef.current) {
      lightsRef.current.rotation.y += delta * 0.12
    }
  })

  return (
    <group position={[0, -0.52, 0]}>
      {/* Snowy ground mound inside globe */}
      <mesh position={[0, -0.02, 0]} scale={[1, 0.28, 1]}>
        <sphereGeometry args={[0.92, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e8f3ff" roughness={0.65} metalness={0.05} />
      </mesh>

      {/* Tree trunk */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.055, 0.085, 0.28, 12]} />
        <meshStandardMaterial color="#4e2f1e" roughness={0.9} />
      </mesh>

      {/* Layered pine foliage tiers */}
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
            roughness={0.68}
            metalness={0.08}
            emissive="#07281a"
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}

      {/* Sparkling spiral fairy lights */}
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
          size={isMobile ? 0.052 : 0.045}
          vertexColors
          transparent
          opacity={0.95}
          sizeAttenuation
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Metallic Christmas baubles */}
      {ornaments.map((o, idx) => (
        <mesh key={idx} position={o.pos}>
          <sphereGeometry args={[o.size, 12, 12]} />
          <meshStandardMaterial
            color={o.color}
            metalness={0.75}
            roughness={0.2}
            emissive={o.color}
            emissiveIntensity={0.45}
          />
        </mesh>
      ))}

      {/* Glowing golden star topper */}
      <group ref={starRef} position={[0, 1.31, 0]}>
        <mesh>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial
            color="#fff2b2"
            emissive="#ffca4b"
            emissiveIntensity={2.1}
            metalness={0.5}
            roughness={0.15}
          />
        </mesh>
        <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <octahedronGeometry args={[0.078, 0]} />
          <meshStandardMaterial
            color="#fff9db"
            emissive="#ffd970"
            emissiveIntensity={2.1}
          />
        </mesh>
      </group>
      <pointLight position={[0, 1.35, 0]} intensity={2.4} distance={2.8} color="#ffd77a" />

      {/* Gift boxes under the tree */}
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

function AmbientSnow({ count, radius, height, yOffset, speed }) {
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
      arr[i3] += Math.sin(t * 0.7 + phase) * delta * 0.06
      if (arr[i3 + 1] < minY) {
        arr[i3 + 1] = maxY
      }
    }
    attr.needsUpdate = true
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
        size={0.045}
        color="#ffffff"
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

export default function ChristmasSnowGlobe({ inside, isMobile }) {
  const skyTexture = useTexture(EPIC_URL)
  const skyMatRef = useRef()
  const glassGroupRef = useRef()
  const greetingRef = useRef()
  const { camera } = useThree()

  const configuredSkyTex = useMemo(() => {
    const tex = skyTexture.clone()
    tex.needsUpdate = true
    if ('colorSpace' in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [skyTexture])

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
      configuredSkyTex.dispose()
      plaqueTex.dispose()
      bannerTex.dispose()
    }
  }, [configuredSkyTex, plaqueTex, bannerTex])

  useEffect(() => {
    const targetDist = inside ? 0.55 : isMobile ? 4.35 : 3.45
    const targetY = inside ? 0.28 : 0.42

    gsap.to(camera.position, {
      x: inside ? 0.15 : targetDist * 0.72,
      y: targetY,
      z: inside ? targetDist : targetDist * 0.72,
      duration: 1.6,
      ease: 'power3.inOut'
    })

    gsap.to(camera, {
      fov: inside ? (isMobile ? 76 : 72) : isMobile ? 52 : 46,
      duration: 1.4,
      ease: 'power2.inOut',
      onUpdate: () => camera.updateProjectionMatrix()
    })
  }, [inside, isMobile, camera])

  const targetSkyColor = useMemo(() => new THREE.Color(), [])

  useFrame((state, delta) => {
    if (skyMatRef.current) {
      targetSkyColor.set(inside ? '#ffffff' : '#96b4cf')
      easing.dampC(skyMatRef.current.color, targetSkyColor, 0.35, delta)
    }
    if (greetingRef.current) {
      greetingRef.current.lookAt(camera.position)
      const targetOpacity = inside ? 0.96 : 0
      easing.damp(greetingRef.current.material, 'opacity', targetOpacity, 0.3, delta)
    }
  })

  return (
    <group>
      {/* Full 360° Northern Lights & Snowy Christmas Village Panorama Background (Works 100% on iPhone!) */}
      <mesh rotation={[0, -Math.PI * 0.65, 0]}>
        <sphereGeometry args={[42, 32, 24]} />
        <meshBasicMaterial
          ref={skyMatRef}
          map={configuredSkyTex}
          side={THREE.BackSide}
          color="#96b4cf"
        />
      </mesh>

      {/* Fireworks active when inside the snow globe */}
      {inside && <FireWorks />}

      {/* Outdoor drifting winter snow */}
      <AmbientSnow
        count={isMobile ? 160 : 320}
        radius={8}
        height={7}
        yOffset={0.6}
        speed={0.35}
      />

      {/* Centerpiece Crystal Snow Globe & Christmas Tree */}
      <group position={[0, 0.15, 0]}>
        {/* Radiant 3D Christmas Tree + Gifts inside the snow globe */}
        <TreeInsideGlobe isMobile={isMobile} />

        {/* Snow swirling inside the crystal dome */}
        <AmbientSnow
          count={isMobile ? 140 : 280}
          radius={0.95}
          height={1.6}
          yOffset={0.22}
          speed={0.28}
        />

        {/* Floating Greeting Banner visible when entering the snow globe */}
        <mesh ref={greetingRef} position={[0, 0.88, -0.35]}>
          <planeGeometry args={[1.65, 0.82]} />
          <meshBasicMaterial
            map={bannerTex}
            transparent
            opacity={0}
            depthWrite={false}
          />
        </mesh>

        {/* Glass Dome & Luxury Pedestal (smoothly hidden when zoomed inside) */}
        <group ref={glassGroupRef} visible={!inside}>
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

          {/* Subtle champagne-gold equatorial ring halo */}
          <mesh position={[0, -0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.92, 0.032, 16, 48]} />
            <meshStandardMaterial
              color="#f3d285"
              metalness={0.85}
              roughness={0.2}
              emissive="#8a5a14"
              emissiveIntensity={0.35}
            />
          </mesh>

          {/* Luxury Burgundy Velvet Pedestal */}
          <mesh position={[0, -0.92, 0]}>
            <cylinderGeometry args={[0.92, 1.06, 0.44, 40]} />
            <meshStandardMaterial
              color="#521020"
              roughness={0.35}
              metalness={0.35}
            />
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
            <meshStandardMaterial
              map={plaqueTex}
              metalness={0.55}
              roughness={0.28}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}
