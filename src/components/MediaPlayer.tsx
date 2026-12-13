import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Maximize, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'

interface MediaPlayerProps {
  src: string
  title: string
  poster?: string
  previewSeconds?: number
  paywallHref?: string
  paywallLabel?: string
  completionMessage?: string
  onPaywallNavigate?: () => void
}

interface SafariVideoElement extends HTMLVideoElement {
  webkitDisplayingFullscreen?: boolean
  webkitEnterFullscreen?: () => void
  webkitExitFullscreen?: () => void
}

/** Plays a visitor-selected preview and reports buffering or playback errors. */
function MediaPlayer({ src, title, poster, previewSeconds, paywallHref, paywallLabel, completionMessage, onPaywallNavigate }: MediaPlayerProps) {
  const [message, setMessage] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [volume, setVolume] = useState(0.7)
  const [showVolume, setShowVolume] = useState(false)
  const [previewComplete, setPreviewComplete] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [hasVideoFrame, setHasVideoFrame] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const playbackRequested = useRef(false)
  const resumePosition = useRef<number | null>(null)
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const loadingTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function beginLoading() {
    if (loadingTimer.current) clearTimeout(loadingTimer.current)
    setMessage('Loading video…')
    loadingTimer.current = setTimeout(() => setMessage('Still loading. Your connection may be slow.'), 8000)
  }

  function clearLoading() {
    if (loadingTimer.current) clearTimeout(loadingTimer.current)
    loadingTimer.current = null
    setMessage('')
  }

  function revealControls() {
    setControlsVisible(true)
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current)
    if (isPlaying && !previewComplete) {
      hideControlsTimer.current = setTimeout(() => setControlsVisible(false), 2200)
    }
  }

  useEffect(() => () => {
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current)
    if (loadingTimer.current) clearTimeout(loadingTimer.current)
  }, [])

  useEffect(() => {
    if (!isPlaying || previewComplete) {
      setControlsVisible(true)
      if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current)
      return
    }
    revealControls()
  }, [isPlaying, previewComplete])

  async function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      playbackRequested.current = true
      beginLoading()
      try {
        await video.play()
      } catch {
        setMessage('Playback could not start. Tap play to try again.')
      }
    } else video.pause()
  }

  async function retryPlayback() {
    const video = videoRef.current
    if (!video) return
    playbackRequested.current = true
    resumePosition.current = video.currentTime
    setHasVideoFrame(false)
    beginLoading()
    video.load()
    try {
      await video.play()
    } catch {
      setMessage('Playback could not start. Check your connection and try again.')
    }
  }

  function replay() {
    const video = videoRef.current
    if (video) {
      setPreviewComplete(false)
      setMessage('')
      video.currentTime = 0
      void video.play().catch(() => setMessage('Playback could not start. Tap play to try again.'))
    }
  }

  function stopAtPreviewLimit() {
    const video = videoRef.current
    if (video) setCurrentTime(video.currentTime)
    if (video && previewSeconds !== undefined && video.currentTime >= previewSeconds) {
      video.pause()
          video.currentTime = Math.min(previewSeconds, video.duration || previewSeconds)
      setPreviewComplete(true)
    }
  }

  function seekTo(time: number) {
    const video = videoRef.current
    if (!video) return
    const maxTime = previewSeconds === undefined ? duration : Math.min(previewSeconds, duration || previewSeconds)
    video.currentTime = Math.min(time, maxTime)
    setCurrentTime(video.currentTime)
  }

  async function toggleFullscreen() {
    const video = videoRef.current as SafariVideoElement | null
    const stage = video?.parentElement
    if (!video || !stage) return
    if (video.webkitDisplayingFullscreen) {
      video.webkitExitFullscreen?.()
      return
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return
    }
    if (typeof stage.requestFullscreen === 'function') {
      try {
        await stage.requestFullscreen()
        return
      } catch {
        // iPhone Safari supports fullscreen on the video element, not its container.
      }
    }
    if (typeof video.webkitEnterFullscreen === 'function') video.webkitEnterFullscreen()
    else setMessage('Fullscreen is not supported in this browser.')
  }

  function handlePlayerKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || previewComplete) return
    if (event.code === 'Space') {
      event.preventDefault()
      void togglePlayback()
    } else if (event.key.toLowerCase() === 'f') {
      event.preventDefault()
      void toggleFullscreen()
    } else if (event.key.toLowerCase() === 'm') {
      event.preventDefault()
      setIsMuted((muted) => !muted)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      seekTo(currentTime + (event.key === 'ArrowRight' ? 5 : -5))
    }
  }

  return (
    <div className="media-player">
      <div className={`player-stage${controlsVisible ? '' : ' player-controls-hidden'}${hasVideoFrame ? ' has-video-frame' : ''}`} tabIndex={0} onKeyDown={handlePlayerKeyDown} onPointerMove={revealControls} onPointerDown={revealControls} onPointerEnter={revealControls} onFocusCapture={revealControls}>
        {poster && <img className="player-poster" src={poster} alt="" />}
        <video
          ref={videoRef}
          aria-label={title}
          playsInline
          preload="metadata"
          muted={isMuted}
          poster={poster}
          onTimeUpdate={stopAtPreviewLimit}
          onLoadedData={() => setHasVideoFrame(true)}
          onLoadedMetadata={(event) => {
            const video = event.currentTarget
            setDuration(video.duration)
            if (resumePosition.current !== null) {
              video.currentTime = Math.min(resumePosition.current, video.duration || resumePosition.current)
              setCurrentTime(video.currentTime)
              resumePosition.current = null
            }
          }}
          onLoadStart={() => { if (playbackRequested.current) beginLoading() }}
          onCanPlay={clearLoading}
          onPlay={() => setIsPlaying(true)}
          onPlaying={clearLoading}
          onPause={() => setIsPlaying(false)}
          onEnded={(event) => {
            setIsPlaying(false)
            if (previewSeconds !== undefined) {
              const video = event.currentTarget
              video.currentTime = Math.min(previewSeconds, video.duration || previewSeconds)
              setCurrentTime(video.currentTime)
              setPreviewComplete(true)
            }
          }}
          onWaiting={(event) => { if (playbackRequested.current && !event.currentTarget.paused) setMessage('Buffering video…') }}
          onStalled={(event) => { if (playbackRequested.current && !event.currentTarget.paused) setMessage('Still loading. Your connection may be slow.') }}
          onError={() => { if (loadingTimer.current) clearTimeout(loadingTimer.current); setMessage('Video could not load. Check your connection and retry.') }}
        >
          <source src={src} type="video/mp4" />
          Your browser does not support video playback.
        </video>
        {!previewComplete && <button className={`player-center-toggle${isPlaying ? ' is-playing' : ''}`} type="button" onClick={() => void togglePlayback()} aria-label={isPlaying ? 'Pause video' : 'Play video'}>{isPlaying ? <Pause size={34} fill="currentColor" /> : <Play size={34} fill="currentColor" />}</button>}
        {previewComplete && <div className="player-paywall" role="status">
          <strong>Preview ended</strong>
          <p>{completionMessage ?? 'Continue to unlock this experience.'}</p>
          {paywallHref && <Link className="player-paywall-link" to={paywallHref} onClick={onPaywallNavigate}>{paywallLabel ?? 'Continue to payment'}</Link>}
        </div>}
        {!previewComplete && message && <div className="player-inline-status" role="status">{message.includes('loading') || message.includes('Loading') ? <span className="loading-indicator" aria-hidden="true" /> : null}{message}{(message.includes('retry') || message.includes('Retry')) && <button className="player-retry" type="button" onClick={() => void retryPlayback()}>Retry</button>}</div>}
        {!previewComplete && <div className="player-controls" aria-label="Video controls" aria-hidden={!controlsVisible}>
          <div className="player-timeline"><span>{Math.floor(currentTime)}s</span><input aria-label="Video position" type="range" min="0" max={previewSeconds === undefined ? duration : Math.min(duration || previewSeconds, previewSeconds)} step="0.1" value={currentTime} onChange={(event) => seekTo(Number(event.target.value))} /><span>{previewSeconds === undefined ? Math.floor(duration) : Math.min(Math.floor(duration || previewSeconds), previewSeconds)}s</span></div>
          <div className="player-control-buttons">
            <button type="button" onClick={() => void togglePlayback()} aria-label={isPlaying ? 'Pause video' : 'Play video'}>{isPlaying ? <Pause size={19} /> : <Play size={19} />}</button>
            <button type="button" onClick={replay} aria-label="Replay video"><RotateCcw size={18} /></button>
            <div className={`player-volume-control${showVolume ? ' is-open' : ''}`} onMouseEnter={() => setShowVolume(true)} onMouseLeave={() => setShowVolume(false)}>
              <button type="button" onClick={() => { setShowVolume((visible) => !visible); setIsMuted((muted) => !muted) }} aria-label={isMuted ? 'Unmute video and show volume' : 'Mute video and show volume'}>{isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
              <input className="player-volume" aria-label="Volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => {
                const nextVolume = Number(event.target.value)
                setVolume(nextVolume)
                setIsMuted(nextVolume === 0)
                if (videoRef.current) videoRef.current.volume = nextVolume
              }} />
            </div>
            <button type="button" onClick={() => void toggleFullscreen()} aria-label="Toggle fullscreen"><Maximize size={18} /></button>
          </div>
        </div>}
      </div>
      <p className="player-caption">Video preview · provenance and reuse rights pending confirmation</p>
    </div>
  )
}

export default MediaPlayer
