import { useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'

interface MediaPlayerProps {
  src: string
  title: string
  poster?: string
}

/** Plays a visitor-selected preview and reports buffering or playback errors. */
function MediaPlayer({ src, title, poster }: MediaPlayerProps) {
  const [message, setMessage] = useState('')
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)

  async function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      try {
        await video.play()
      } catch {
        setMessage('Playback could not start. Tap play to try again.')
      }
    } else video.pause()
  }

  function replay() {
    const video = videoRef.current
    if (video) {
      video.currentTime = 0
      void video.play().catch(() => setMessage('Playback could not start. Tap play to try again.'))
    }
  }

  return (
    <div className="media-player">
      <video
        ref={videoRef}
        aria-label={title}
        playsInline
        preload="metadata"
        muted={isMuted}
        poster={poster}
        onLoadStart={() => setMessage('Loading preview…')}
        onCanPlay={() => setMessage('')}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
        onWaiting={() => setMessage('The preview is buffering.')}
        onStalled={() => setMessage('Loading is taking longer than expected.')}
        onError={() => setMessage('This preview could not be played.')}
      >
        <source src={src} type="video/mp4" />
        Your browser does not support video playback.
      </video>
      <div className="player-controls" aria-label="Video controls">
        <button type="button" onClick={() => void togglePlayback()} aria-label={isPlaying ? 'Pause video' : 'Play video'}>{isPlaying ? <Pause size={19} /> : <Play size={19} />}</button>
        <button type="button" onClick={replay} aria-label="Replay video"><RotateCcw size={18} /></button>
        <button type="button" onClick={() => setIsMuted((muted) => !muted)} aria-label={isMuted ? 'Unmute video' : 'Mute video'}>{isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>
      </div>
      <p className="player-caption">Video preview · provenance and reuse rights pending confirmation</p>
      {message && <p className="player-status" role="status">{message}</p>}
    </div>
  )
}

export default MediaPlayer
