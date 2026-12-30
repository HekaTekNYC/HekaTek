import {lazy, Suspense} from "react"

import Button from "../../components/button/Button"
import {useCalendlyPopup} from "../../hooks/useCalendlyPopup"

import "./hero-section.scss"

const VideoComponent = lazy(() => import("../../components/video/Video"))

const HeroSection = () => {
  const openCalendlyPopup = useCalendlyPopup()
  return (
    <>
      <div className="hero-format">
        <div className="hero-container">
          <div className="hero-top">
            <h1 className="hero-section-header">
              ENVISION
              <br />
              INNOVATE
              <br />
              TRANSFORM
            </h1>
            <p className="hero-subheader">We build software.</p>
            <p className="hero-subheader">
              Our own apps, plus custom-coded websites for businesses that want
              more than a template. A two-person Brooklyn studio.
            </p>
            <Button
              text={"Schedule a Meeting"}
              onClick={openCalendlyPopup}
              btnType={"solid"}
              width={"short"}
            />
          </div>
          <div className="hero-under">
            <div className="hero-video-container">
              <Suspense fallback={<div>Loading...</div>}>
                <VideoComponent
                  sources={[
                    {
                      src: "https://ik.imagekit.io/snjtzh7cg/Hekatek/abstract-hero-og.mp4?updatedAt=1723124823587",
                      type: "video/mp4",
                    },
                  ]}
                  alt={"abstract purple design"}
                  width="1920"
                  height="1080"
                />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default HeroSection
