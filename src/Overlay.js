import { useState } from 'react'
import { GREETING } from './photosData'

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${m}:${s}`
}

export default function Overlay({
  inside,
  setInside,
  onOpenGiftCard,
  musicPlaying,
  onToggleMusic,
  cleanMode,
  setCleanMode,
  isRecording,
  recordSeconds,
  onStartRecording,
  onStopRecording,
  recordNotice
}) {
  const [recordMenuOpen, setRecordMenuOpen] = useState(false)

  if (isRecording) {
    return (
      <div className="recording-badge-wrap">
        <button type="button" className="recording-stop-pill" onClick={onStopRecording}>
          <span className="rec-dot" />
          REC {formatDuration(recordSeconds)} · 点击停止并保存
        </button>
      </div>
    )
  }

  if (cleanMode) {
    return (
      <button
        type="button"
        className="clean-restore-pill"
        onClick={() => setCleanMode(false)}
      >
        显示菜单
      </button>
    )
  }

  return (
    <>
      <header className="hero-header">
        <div className="hero-kicker">❄ SPECIAL EDITION ❄</div>
        <h1 className="hero-title">{GREETING.headline}</h1>
      </header>

      {recordNotice && <div className="toast-notice">{recordNotice}</div>}

      <footer className="footer dock-footer">
        <div className="dock-hint">
          拖拽旋转 · 双指缩放 · 点击环绕照片放大观赏
        </div>

        <div className="dock-bar">
          <button
            type="button"
            className="dock-btn primary"
            onClick={() => setInside(!inside)}
          >
            <span className="dock-icon">{inside ? '🌍' : '✨'}</span>
            <span>{inside ? '返回全景' : '进入雪景球'}</span>
          </button>

          <button
            type="button"
            className="dock-btn gift"
            onClick={onOpenGiftCard}
          >
            <span className="dock-icon">🎁</span>
            <span>惊喜贺卡</span>
          </button>

          <button
            type="button"
            className={`dock-btn ${musicPlaying ? 'active' : ''}`}
            onClick={onToggleMusic}
          >
            <span className="dock-icon">{musicPlaying ? '🔊' : '🎵'}</span>
            <span>{musicPlaying ? '音乐开' : '音乐'}</span>
          </button>

          <div className="record-menu-anchor">
            <button
              type="button"
              className={`dock-btn ${recordMenuOpen ? 'active' : ''}`}
              onClick={() => setRecordMenuOpen((v) => !v)}
            >
              <span className="dock-icon">🎬</span>
              <span>录屏</span>
            </button>

            {recordMenuOpen && (
              <div className="record-popover">
                <button
                  type="button"
                  className="popover-item"
                  onClick={() => {
                    setRecordMenuOpen(false)
                    setCleanMode(true)
                  }}
                >
                  👁 纯净模式（隐藏界面方便手机录屏）
                </button>
                <button
                  type="button"
                  className="popover-item accent"
                  onClick={() => {
                    setRecordMenuOpen(false)
                    onStartRecording()
                  }}
                >
                  ⏺ 一键录制高清视频并下载
                </button>
              </div>
            )}
          </div>
        </div>
      </footer>
    </>
  )
}
