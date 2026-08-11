import { useState, useEffect } from 'react';
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadFull } from "tsparticles";
import './index.css';

function App() {
  const [init, setInit] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [isBlasting, setIsBlasting] = useState(false);
  const [countdownText, setCountdownText] = useState('');
  const [animClass, setAnimClass] = useState('');

  // Initialize tsparticles
  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine);
    }).then(() => {
      setInit(true);
    });
  }, []);

  // Deep rocket rumble sound
  const playRocketSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const bufferSize = ctx.sampleRate * 3;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(100, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 1);
      filter.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 3);
      
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(1.5, ctx.currentTime + 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 2.5);
      
      noise.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      noise.start();
    } catch (e) {
      console.warn('Rocket audio failed', e);
    }
  };

  // Simple Web Audio API beep
  const playBeep = (frequency, type = 'sine', duration = 0.2) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play failed', e);
    }
  };

  const handleLaunch = () => {
    setIsLaunching(true);

    const sequence = [
      { text: '3', delay: 500, freq: 1200, anim: 'anim-count', duration: 0.1 },
      { text: '2', delay: 1500, freq: 1200, anim: 'anim-count', duration: 0.1 },
      { text: '1', delay: 2500, freq: 1200, anim: 'anim-count', duration: 0.1 },
      { text: '', delay: 3500, freq: 300, anim: 'anim-blast', isBlast: true, duration: 1.5 }
    ];

    sequence.forEach(step => {
      setTimeout(() => {
        // Trigger reflow for animation reset
        setAnimClass('');
        setTimeout(() => {
          if (step.isBlast) {
            setIsBlasting(true);
            playRocketSound();
          } else {
            setCountdownText(step.text);
            playBeep(step.freq, 'sine', step.duration);
          }
          setAnimClass(step.anim);
        }, 50);
      }, step.delay);
    });

    // Redirect
    setTimeout(() => {
      window.location.href = 'https://seds-kdu-web.vercel.app/';
    }, 5500);
  };

  const particlesOptions = {
    background: {
      color: {
        value: "transparent",
      },
    },
    fpsLimit: 120,
    interactivity: {
      events: {
        onClick: {
          enable: true,
          mode: "push",
        },
        onHover: {
          enable: true,
          mode: "grab",
        },
      },
      modes: {
        push: {
          quantity: 4,
        },
        grab: {
          distance: 150,
          links: {
            opacity: 0.5,
          },
        },
      },
    },
    particles: {
      color: {
        value: "#ffffff",
      },
      links: {
        color: "#00e5ff",
        distance: 150,
        enable: true,
        opacity: 0.2,
        width: 1,
      },
      move: {
        direction: "none",
        enable: true,
        outModes: {
          default: "bounce",
        },
        random: false,
        speed: 1,
        straight: false,
      },
      number: {
        density: {
          enable: true,
        },
        value: 100,
      },
      opacity: {
        value: 0.5,
      },
      shape: {
        type: "circle",
      },
      size: {
        value: { min: 1, max: 3 },
      },
    },
    detectRetina: true,
  };

  return (
    <>
      {init && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0 }}>
          <Particles id="tsparticles" options={particlesOptions} />
        </div>
      )}

      <div className="nebula"></div>

      <main className="content">
        <div className="fade-up">
          <img src="/logo.png" alt="SEDS KDU Logo" className="logo" />
        </div>

        <h1 className="fade-up delay-1">Ready to Launch!</h1>

        <p className="intro fade-up delay-2">
          Welcome to the new digital home of SEDS KDU.
          Join the premier student space exploration and development society at General Sir John Kotelawala Defence University as we push the boundaries of innovation.
        </p>

        <div className="fade-up delay-3">
          <button
            className="cta-button"
            onClick={handleLaunch}
            disabled={isLaunching}
          >
            Launch Website
          </button>
        </div>
      </main>

      <footer>
        <p>&copy; 2026 SEDS KDU. All rights reserved.</p>
      </footer>

      {/* Launch Overlay */}
      <div className={`launch-overlay ${isLaunching ? 'active' : ''} ${isBlasting ? 'blasting' : ''}`}>
        {!isBlasting ? (
          <div className={`launch-text ${animClass}`}>{countdownText}</div>
        ) : (
          <div className={`rocket-container ${animClass}`}>
            <svg className="rocket-svg" viewBox="0 0 200 600" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="bodyGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#e0e0e0" />
                  <stop offset="50%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#d0d0d0" />
                </linearGradient>
                <linearGradient id="finGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#0a58ca" />
                  <stop offset="100%" stopColor="#0dcaf0" />
                </linearGradient>
                <radialGradient id="flameWhite" cx="50%" cy="0%" r="60%" fx="50%" fy="0%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="40%" stopColor="#ffffcc" />
                  <stop offset="100%" stopColor="#ffcc00" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="flameYellow" cx="50%" cy="0%" r="70%" fx="50%" fy="0%">
                  <stop offset="0%" stopColor="#ffee58" />
                  <stop offset="50%" stopColor="#ff9800" />
                  <stop offset="100%" stopColor="#ff5722" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="flameOuter" cx="50%" cy="0%" r="80%" fx="50%" fy="0%">
                  <stop offset="0%" stopColor="#ff5722" />
                  <stop offset="60%" stopColor="#d32f2f" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#4a0000" stopOpacity="0" />
                </radialGradient>
                <filter id="flameTurbulence" x="-50%" y="-10%" width="200%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.04 0.15" numOctaves="4" seed="2" result="turb">
                    <animate attributeName="seed" from="1" to="100" dur="0.5s" repeatCount="indefinite" />
                  </feTurbulence>
                  <feDisplacementMap in="SourceGraphic" in2="turb" scale="18" xChannelSelector="R" yChannelSelector="G" />
                </filter>
                <filter id="flameGlow">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Realistic Multi-Layer Exhaust Plume */}
              <g className="svg-flames" filter="url(#flameTurbulence)">
                {/* Outermost red/dark plume */}
                <ellipse cx="100" cy="480" rx="55" ry="110" fill="url(#flameOuter)" opacity="0.7" />
                {/* Middle orange plume */}
                <ellipse cx="100" cy="460" rx="35" ry="90" fill="url(#flameYellow)" opacity="0.85" />
                {/* Inner white-hot core */}
                <ellipse cx="100" cy="440" rx="18" ry="60" fill="url(#flameWhite)" />
              </g>

              {/* Glow halo around nozzle */}
              <ellipse cx="100" cy="375" rx="50" ry="15" fill="#ff9800" opacity="0.4" filter="url(#flameGlow)" />

              {/* Engine Nozzle */}
              <path d="M75 330 L 65 365 L 135 365 L 125 330 Z" fill="#495057"/>
              <path d="M60 365 L 140 365 L 140 375 L 60 375 Z" fill="#212529"/>

              {/* Side Fins */}
              <path d="M60 220 Q 20 300 20 350 L 50 350 Q 55 280 70 260 Z" fill="url(#finGrad)" stroke="#084298" strokeWidth="2"/>
              <path d="M140 220 Q 180 300 180 350 L 150 350 Q 145 280 130 260 Z" fill="url(#finGrad)" stroke="#084298" strokeWidth="2"/>
              
              {/* Fin Orange Accents */}
              <path d="M25 340 L 45 340 Q 40 310 50 280 Q 25 310 25 340 Z" fill="#ff9800"/>
              <path d="M175 340 L 155 340 Q 160 310 150 280 Q 175 310 175 340 Z" fill="#ff9800"/>

              {/* Main Body */}
              <path d="M100 30 C 140 90 150 200 135 330 L 65 330 C 50 200 60 90 100 30 Z" fill="url(#bodyGrad)" stroke="#adb5bd" strokeWidth="2"/>
              
              {/* Nose Cone Stripes */}
              <path d="M100 30 C 112 48 118 64 121 80 L 79 80 C 82 64 88 48 100 30 Z" fill="#ff9800"/>
              <path d="M121 80 L 79 80 C 76 95 74 105 73 110 L 127 110 C 126 105 124 95 121 80 Z" fill="#ffc107"/>
              
              {/* Windows */}
              <circle cx="100" cy="150" r="14" fill="#0dcaf0" stroke="#055160" strokeWidth="4"/>
              <circle cx="95" cy="145" r="4" fill="#ffffff" opacity="0.8"/>
              <circle cx="100" cy="220" r="22" fill="#0dcaf0" stroke="#055160" strokeWidth="5"/>
              <circle cx="92" cy="212" r="7" fill="#ffffff" opacity="0.8"/>

              {/* Rivets */}
              <circle cx="75" cy="200" r="2" fill="#ced4da"/>
              <circle cx="72" cy="220" r="2" fill="#ced4da"/>
              <circle cx="77" cy="240" r="2" fill="#ced4da"/>
            </svg>
            <div className="massive-flames">
               <div className="flame-layer flame-layer-1"></div>
               <div className="flame-layer flame-layer-2"></div>
               <div className="flame-layer flame-layer-3"></div>
               <div className="smoke smoke-left"></div>
               <div className="smoke smoke-right"></div>
            </div>
          </div>
        )}
        
        {isBlasting && <div className="parallax-stars"></div>}
        {isBlasting && <div className="parallax-stars layer2"></div>}
      </div>
    </>
  );
}

export default App;
