// // In VideoBackground.jsx
// import React, { useState, useEffect } from 'react';
// import './VideoBackground.css';

// const VideoBackground = ({ videos, intervalTime = 10000 }) => {
//   const [currentVideoIndex, setCurrentVideoIndex] = useState(0);

//   useEffect(() => {
//     if (videos.length <= 1) return;

//     const interval = setInterval(() => {
//       setCurrentVideoIndex((prevIndex) => 
//         (prevIndex + 1) % videos.length
//       );
//     }, intervalTime);

//     return () => clearInterval(interval);
//   }, [videos.length, intervalTime]);

//   return (
//     <div className="video-background">
//       {videos.map((video, index) => (
//         <video
//           key={index}
//           autoPlay
//           loop
//           muted
//           playsInline
//           className={`video-item ${
//             index === currentVideoIndex ? 'active' : ''
//           }`}
//         >
//           <source src={video} type="video/mp4" />
//           Your browser does not support the video tag.
//         </video>
//       ))}
//     </div>
//   );
// };

// export default VideoBackground;

import React, { useState, useEffect } from 'react';
import './VideoBackground.css';

const VideoBackground = ({ videos, intervalTime = 10000 }) => {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [videoError, setVideoError] = useState(false);

  // Convert Google Drive view links to direct download links
  const convertToDirectLink = (driveUrl) => {
    // Extract file ID from the URL
    const match = driveUrl.match(/\/d\/(.+?)\//);
    if (match && match[1]) {
      const fileId = match[1];
      // Use the direct download format
      return `https://drive.google.com/uc?export=download&id=${fileId}`;
    }
    return driveUrl;
  };

  const directVideoLinks = videos.map(convertToDirectLink);

  useEffect(() => {
    if (videos.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentVideoIndex((prevIndex) => 
        (prevIndex + 1) % videos.length
      );
    }, intervalTime);

    return () => clearInterval(interval);
  }, [videos.length, intervalTime]);

  const handleVideoError = (e) => {
    console.error('Video failed to load:', e);
    setVideoError(true);
  };

  if (videoError) {
    return (
      <div className="video-background" style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        color: 'white',
        fontSize: '1.2rem',
        textAlign: 'center',
        padding: '2rem'
      }}>
        <div>
          <p>Videos cannot be loaded from Google Drive.</p>
          <p style={{ fontSize: '0.9rem', marginTop: '1rem', opacity: 0.7 }}>
            Please download the videos and add them to your /public/videos folder,
            or use a proper video hosting service.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="video-background">
      {directVideoLinks.map((video, index) => (
        <video
          key={index}
          autoPlay
          loop
          muted
          playsInline
          onError={handleVideoError}
          className={`video-item ${
            index === currentVideoIndex ? 'active' : ''
          }`}
        >
          <source src={video} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      ))}
      
      {/* Loading indicator */}
      <div className="video-loading" style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        color: 'white',
        fontSize: '1rem',
        opacity: 0.5
      }}>
      </div>
    </div>
  );
};

export default VideoBackground;