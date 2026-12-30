import {useEffect, useRef} from "react"
import {useIsVisible} from "../../hooks/use-is-visible"

/** Muted looping video that plays while on screen, showing the poster until it can. */
const VideoComponent = ({sources, poster, alt}) => {
  const {isVisible, targetRef} = useIsVisible(
    {
      root: null,
      rootMargin: "200px",
      threshold: 0.1,
    },
    false
  )

  const videoRef = useRef(null)

  useEffect(() => {
    if (videoRef.current) {
      if (isVisible) {
        videoRef.current.play().catch(e => {
          console.error("Failed to play video:, e")
        })
      } else {
        videoRef.current.pause()
      }
    }
  }, [isVisible])

  return (
    <span
      ref={targetRef}
      style={{
        display: "block",
        position: "relative",
        width: "100%",
        minHeight: "50px",
        height: "100%",
      }}
    >
      <video
        ref={videoRef}
        loop
        muted
        autoPlay={true}
        preload="none"
        poster={poster}
        playsInline
        aria-label={alt}
        style={{
          objectFit: "contain",
          display: "block",
          width: "100%",
          height: "100%",
        }}
      >
        {sources.map(source => (
          <source key={source.src} src={source.src} type={source.type} />
        ))}
        Your browser does not support the video tag. Please try viewing this
        page in a modern browser.
      </video>
    </span>
  )
}

export default VideoComponent
