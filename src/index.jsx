import "./style.css";
import ReactDOM from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import { Canvas, events } from "@react-three/fiber";
import Experience from "./Experience.jsx";
import Cursor from "./component/Cursor/Cursor.jsx";
import CameraParallax from "./component/CameraParallax/CameraParallax.jsx";
import TextComponent from "./Rcomponent/TextComponent.jsx";
import VideoBackground from "./Rcomponent/video/VideoBackground.jsx";
import Logo from "./Rcomponent/Logo/Logo.jsx";
import Number from "./Rcomponent/numbers/Number.jsx";
import Card from "./Rcomponent/GlassCard/Card.jsx";
import Loader from "./component/Loader2/Loader.jsx";
const root = ReactDOM.createRoot(document.querySelector("#root"));

// Replace the local video sources with Google Drive URLs
const videoSources = [
  "https://res.cloudinary.com/dcm0qgsxn/video/upload/v1768344657/v1_3_c74lfy.mp4",
  "https://res.cloudinary.com/dcm0qgsxn/video/upload/v1768346483/v1_2_online-video-cutter.com_v1ojdt.mp4"
];

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);
  const backgroundAudioRef = useRef(null);

  useEffect(() => {
    // Set body background to match loader
    document.body.style.backgroundColor = '#021514';

    // Initialize background sound
    backgroundAudioRef.current = new Audio('/sounds/backgroundSound.mp3');
    backgroundAudioRef.current.loop = true; // Loop the background sound
    backgroundAudioRef.current.volume = 0.3; // Adjust volume as needed

    const timer = setTimeout(() => {
      setFadeOut(true); // Start fade out animation
      setTimeout(() => {
        setIsLoading(false); // Remove loader after fade completes
        // Remove body background to reveal Canvas background
        document.body.style.backgroundColor = 'transparent';

        // Play background sound when project is ready
        if (backgroundAudioRef.current) {
          backgroundAudioRef.current.play().catch(err =>
            console.log('Background audio autoplay failed:', err)
          );
        }
      }, 600); // Match CSS transition duration
    }, 3000);

    return () => {
      clearTimeout(timer);
      // Cleanup audio on unmount
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.pause();
        backgroundAudioRef.current = null;
      }
    };
  }, []);

  return (
    <>
      {isLoading && <Loader fadeOut={fadeOut} />}

      <div style={{ 
        opacity: isLoading ? 0 : 1, 
        transition: 'opacity 0.6s ease-in'
      }}>
      <div>
        <Logo />
        <TextComponent />
        <VideoBackground videos={videoSources} intervalTime={5000} />
        <Number />
        <Card />
      </div>

      <Cursor />
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100vh",
          zIndex: -1,
        }}
      >
        <Canvas
          events={(store) => ({
            ...events(store), // Custom event computer: Maps pointer coordinates directly to viewport (window)
            // This ensures raycasting works correctly even when the body is scrolled/tall
            compute: (event, state) => {
              state.pointer.set(
                (event.clientX / state.size.width) * 2 - 1,
                -(event.clientY / state.size.height) * 2 + 1
              );
              state.raycaster.setFromCamera(state.pointer, state.camera);
            },
          })}
          eventSource={document.body}
          gl={{ toneMappingExposure: 1.2 }}
          shadows={true}
          camera={{
            fov: 45,
            near: 0.1,
            far: 500,
            position: [-20, 2, 7.5],
            up: [0, 1, 0],
            target: [0, 0, 0],
          }}
        >
          <CameraParallax />
          <Experience />
        </Canvas>
      </div>
      </div>
    </>
  );
}

root.render(<App />);
