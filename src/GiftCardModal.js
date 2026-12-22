import { useEffect, useRef, useState } from 'react'
import { GREETING, PHOTOS } from './photosData'

export default function GiftCardModal({ open, initialMode, initialIndex, onClose }) {
  const [mode, setMode] = useState(initialMode || 'card')
  const [index, setIndex] = useState(initialIndex || 0)
  const [autoPlay, setAutoPlay] = useState(false)
  const touchStartX = useRef(null)
  const thumbRefs = useRef([])

  useEffect(() => {
    if (open) {
      setMode(initialMode || 'card')
      setIndex(typeof initialIndex === 'number' ? initialIndex : 0)
      setAutoPlay(false)
    }
  }, [open, initialMode, initialIndex])

  useEffect(() => {
    if (!open) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (mode === 'album') {
        if (e.key === 'ArrowRight') setIndex((prev) => (prev + 1) % PHOTOS.length)
        if (e.key === 'ArrowLeft') setIndex((prev) => (prev - 1 + PHOTOS.length) % PHOTOS.length)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, mode, onClose])

  useEffect(() => {
    if (!open || mode !== 'album' || !autoPlay) return
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % PHOTOS.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [open, mode, autoPlay])

  useEffect(() => {
    if (mode === 'album' && thumbRefs.current[index]) {
      thumbRefs.current[index].scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      })
    }
  }, [index, mode])

  if (!open) return null

  const currentPhoto = PHOTOS[index] || PHOTOS[0]

  const goPrev = () => setIndex((prev) => (prev - 1 + PHOTOS.length) % PHOTOS.length)
  const goNext = () => setIndex((prev) => (prev + 1) % PHOTOS.length)

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(dx) > 42) {
      if (dx < 0) goNext()
      else goPrev()
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-shell" onClick={(e) => e.stopPropagation()}>
        <div className="modal-topbar">
          <div className="modal-tabs">
            <button
              type="button"
              className={`modal-tab ${mode === 'card' ? 'active' : ''}`}
              onClick={() => {
                setAutoPlay(false)
                setMode('card')
              }}
            >
              🎄 圣诞贺卡
            </button>
            <button
              type="button"
              className={`modal-tab ${mode === 'album' ? 'active' : ''}`}
              onClick={() => setMode('album')}
            >
              📸 回忆相册 ({PHOTOS.length})
            </button>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="关闭">
            ✕
          </button>
        </div>

        {mode === 'card' ? (
          <div className="gift-card-body">
            <div className="gift-card-ribbon">SPECIAL CHRISTMAS GIFT</div>
            <h2 className="gift-card-title">{GREETING.headline}</h2>
            <p className="gift-card-cn">{GREETING.chineseSubtitle}</p>
            <p className="gift-card-en">{GREETING.subtitle}</p>

            <div className="gift-card-fan">
              {[1, 5, 9, 11].map((photoIdx, pos) => (
                <button
                  key={PHOTOS[photoIdx].id}
                  type="button"
                  className={`fan-polaroid fan-pos-${pos}`}
                  onClick={() => {
                    setIndex(photoIdx)
                    setMode('album')
                  }}
                >
                  <img src={PHOTOS[photoIdx].thumb} alt={PHOTOS[photoIdx].title} />
                </button>
              ))}
            </div>

            <div className="gift-card-actions">
              <button
                type="button"
                className="gold-cta"
                onClick={() => setMode('album')}
              >
                打开全部 {PHOTOS.length} 张照片 ✨
              </button>
              <button
                type="button"
                className="ghost-cta"
                onClick={() => {
                  setMode('album')
                  setAutoPlay(true)
                }}
              >
                ▶ 自动轮播欣赏
              </button>
            </div>
            <div className="gift-card-footer">{GREETING.footerTag}</div>
          </div>
        ) : (
          <div className="album-body">
            <div
              className="album-stage"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <button type="button" className="album-nav prev" onClick={goPrev} aria-label="上一张">
                ‹
              </button>

              <div className="album-polaroid-frame">
                <div className="album-photo-wrap">
                  <img
                    key={currentPhoto.id}
                    src={currentPhoto.src}
                    alt={currentPhoto.title}
                    className="album-photo-img"
                  />
                </div>
                <div className="album-caption-bar">
                  <div className="album-caption-top">
                    <span className="album-photo-title">{currentPhoto.title}</span>
                    <span className="album-counter">
                      {String(index + 1).padStart(2, '0')} / {String(PHOTOS.length).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="album-photo-note">{currentPhoto.caption}</div>
                </div>
              </div>

              <button type="button" className="album-nav next" onClick={goNext} aria-label="下一张">
                ›
              </button>
            </div>

            <div className="album-controls-row">
              <button
                type="button"
                className={`mini-pill ${autoPlay ? 'playing' : ''}`}
                onClick={() => setAutoPlay((v) => !v)}
              >
                {autoPlay ? '⏸ 暂停轮播' : '▶ 自动轮播'}
              </button>
              <span className="album-swipe-hint">左右滑动或点击缩略图切换</span>
            </div>

            <div className="album-thumbs">
              {PHOTOS.map((item, i) => (
                <button
                  key={item.id}
                  ref={(el) => {
                    thumbRefs.current[i] = el
                  }}
                  type="button"
                  className={`thumb-btn ${i === index ? 'active' : ''}`}
                  onClick={() => setIndex(i)}
                >
                  <img src={item.thumb} alt={item.title} loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
