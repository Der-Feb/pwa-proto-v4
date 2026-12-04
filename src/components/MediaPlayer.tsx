import { useState } from 'react'

interface MediaPlayerProps {
  src: string
  title: string
  poster?: string
}

/** Plays a visitor-selected preview and reports buffering or playback errors. */
function MediaPlayer({ src, title, poster }: MediaPlayerProps) {
  const [message, setMessage] = useState('')

  return (
    <div className="media-player">
      <video
        aria-label={title}
        controls
        playsInline
        preload="metadata"
        poster={poster}
        onLoadStart={() => setMessage('Loading preview…')}
        onCanPlay={() => setMessage('')}
        onWaiting={() => setMessage('The preview is buffering.')}
        onStalled={() => setMessage('Loading is taking longer than expected.')}
        onError={() => setMessage('This preview could not be played.')}
      >
        <source src={src} type="video/mp4" />
        Your browser does not support video playback.
      </video>
      <p className="player-caption">Video preview · provenance and reuse rights pending confirmation</p>
      {message && <p className="player-status" role="status">{message}</p>}
    </div>
  )
}

export default MediaPlayer
