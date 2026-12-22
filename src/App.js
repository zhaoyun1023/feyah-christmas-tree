import { Canvas } from '@react-three/fiber'
import { useProgress } from '@react-three/drei'
import { Component, useState, Suspense, useRef, useEffect, useCallback } from 'react'
import PostProcessingEffects from './PostProcessingEffects'
import SnowGlobeModel from './SnowGlobeModel'
import PolaroidGallery3D from './PolaroidGallery3D'
import Overlay from './Overlay'
import GiftCardModal from './GiftCardModal'
import SceneSetup from './Scene'
import { asset } from './photosData'

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  render() {
    if (this.state.error) {
      return null
    }
    return this.props.children
  }
}

function SmartLoader({ onOpenGiftCard }) {
  const { active, progress, errors, loaded, total } = useProgress()
  const [dismissed, setDismissed] = useState(false)
  const [showSkip, setShowSkip] = useState(false)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)

  useEffect(() => {
    if (!active && (progress >= 100 || loaded > 0)) {
      const t = setTimeout(() => setHasLoadedOnce(true), 400)
      return () => clearTimeout(t)
    }
  }, [active, progress, loaded])

  useEffect(() => {
    const skipTimer = setTimeout(() => setShowSkip(true), 2600)
    const autoDismiss = setTimeout(() => setDismissed(true), 8500)
    return () => {
      clearTimeout(skipTimer)
      clearTimeout(autoDismiss)
    }
  }, [])

  if (dismissed || hasLoadedOnce) return null

  const pct = Math.min(100, Math.max(0, Math.round(progress)))

  return (
    <div className="smart-loader">
      <div className="smart-loader-card">
        <div className="smart-loader-kicker">❄ SPECIAL CHRISTMAS EDITION ❄</div>
        <div className="smart-loader-title">Feyah Merry Christmas</div>
        <div className="smart-loader-track">
          <div className="smart-loader-bar" style={{ width: `${Math.max(pct, 6)}%` }} />
        </div>
        <div className="smart-loader-meta">
          {total > 0 ? `正在点亮圣诞雪景球 · ${pct}% (${loaded}/${total})` : `正在连接圣诞雪景球 · ${pct}%`}
        </div>
        {errors && errors.length > 0 && (
          <div className="smart-loader-warn">
            部分资源较慢，可直接点击下方进入体验
          </div>
        )}
        {showSkip && (
          <div className="smart-loader-actions">
            <button
              type="button"
              className="smart-loader-btn"
              onClick={() => setDismissed(true)}
            >
              直接进入 3D 场景 ✨
            </button>
            <button
              type="button"
              className="smart-loader-btn secondary"
              onClick={() => {
                setDismissed(true)
                onOpenGiftCard()
              }}
            >
              🎁 先看惊喜贺卡
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const audioRef = useRef(null)
  const canvasElRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const recordTimerRef = useRef(null)

  const [inside, setInside] = useState(false)
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [cleanMode, setCleanMode] = useState(false)

  const [modalState, setModalState] = useState({
    open: false,
    mode: 'card',
    index: 0
  })

  const [isRecording, setIsRecording] = useState(false)
  const [recordSeconds, setRecordSeconds] = useState(0)
  const [recordNotice, setRecordNotice] = useState('')

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Inject local Dancing Script font with PUBLIC_URL-safe path for GitHub Pages
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      @font-face {
        font-family: 'DancingScriptCustom';
        src: url('${asset('/DancingScript-VariableFont_wght.ttf')}') format('truetype');
        font-weight: 400 700;
        font-display: swap;
      }
    `
    document.head.appendChild(style)
    return () => {
      document.head.removeChild(style)
    }
  }, [])

  const showNotice = useCallback((msg) => {
    setRecordNotice(msg)
    setTimeout(() => setRecordNotice(''), 3600)
  }, [])

  const toggleMusic = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    if (musicPlaying) {
      audio.pause()
      setMusicPlaying(false)
    } else {
      try {
        audio.volume = 0.65
        await audio.play()
        setMusicPlaying(true)
      } catch (err) {
        showNotice('请再次轻触屏幕以开启圣诞音乐 🎵')
      }
    }
  }, [musicPlaying, showNotice])

  const startRecording = useCallback(() => {
    const canvas = canvasElRef.current
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setCleanMode(true)
      showNotice('当前手机浏览器不支持网页直录，已切换纯净模式，请直接使用系统录屏 🎬')
      return
    }

    const candidates = [
      'video/mp4;codecs=avc1',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ]
    const mimeType = candidates.find((t) => MediaRecorder.isTypeSupported(t)) || ''

    try {
      const stream = canvas.captureStream(30)
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6000000 })
        : new MediaRecorder(stream)

      chunksRef.current = []
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        clearInterval(recordTimerRef.current)
        const blobType = mimeType || 'video/webm'
        const ext = blobType.includes('mp4') ? 'mp4' : 'webm'
        const blob = new Blob(chunksRef.current, { type: blobType })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `Feyah-Merry-Christmas.${ext}`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 4000)
        setIsRecording(false)
        setRecordSeconds(0)
        showNotice(`视频已保存为 Feyah-Merry-Christmas.${ext} ✨`)
      }

      mediaRecorderRef.current = recorder
      recorder.start(250)
      setIsRecording(true)
      setRecordSeconds(0)
      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1)
      }, 1000)
    } catch (err) {
      setCleanMode(true)
      showNotice('已进入纯净模式，可直接用系统录屏录制 🎬')
    }
  }, [showNotice])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
  }, [])

  const openPhotoFrom3D = useCallback((photoIndex) => {
    setModalState({ open: true, mode: 'album', index: photoIndex })
  }, [])

  const openGiftCard = useCallback(() => {
    setModalState({ open: true, mode: 'card', index: 0 })
  }, [])

  const closeModal = useCallback(() => {
    setModalState((prev) => ({ ...prev, open: false }))
  }, [])

  const canvasConfig = {
    antialias: !isMobile,
    depth: true,
    stencil: false,
    alpha: false,
    preserveDrawingBuffer: !isMobile,
    powerPreference: isMobile ? 'default' : 'high-performance'
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={asset('/music.mp3')}
        loop
        preload="none"
      />

      <SceneErrorBoundary>
        <Canvas
          gl={canvasConfig}
          camera={{ position: [0, 0.35, isMobile ? 5.6 : 4.8], fov: 45, far: 20000 }}
          dpr={isMobile ? 1 : [1, 2]}
          onCreated={({ gl }) => {
            canvasElRef.current = gl.domElement
          }}
        >
          <Suspense fallback={null}>
            <SceneSetup isMobile={isMobile} paused={modalState.open} />
            <SceneErrorBoundary>
              <Suspense fallback={null}>
                <SnowGlobeModel
                  isMobile={isMobile}
                  position={[0, -1.1, 0]}
                  scale={0.09}
                  inside={inside}
                />
              </Suspense>
            </SceneErrorBoundary>
            <SceneErrorBoundary>
              <Suspense fallback={null}>
                <PolaroidGallery3D
                  inside={inside}
                  isMobile={isMobile}
                  onSelectPhoto={openPhotoFrom3D}
                />
              </Suspense>
            </SceneErrorBoundary>
            <PostProcessingEffects isMobile={isMobile} />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      <Overlay
        inside={inside}
        setInside={setInside}
        onOpenGiftCard={openGiftCard}
        musicPlaying={musicPlaying}
        onToggleMusic={toggleMusic}
        cleanMode={cleanMode}
        setCleanMode={setCleanMode}
        isRecording={isRecording}
        recordSeconds={recordSeconds}
        onStartRecording={startRecording}
        onStopRecording={stopRecording}
        recordNotice={recordNotice}
      />

      <GiftCardModal
        open={modalState.open}
        initialMode={modalState.mode}
        initialIndex={modalState.index}
        onClose={closeModal}
      />

      <SmartLoader onOpenGiftCard={openGiftCard} />
    </>
  )
}
