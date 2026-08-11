import { useState, useEffect } from 'react';
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadFull } from "tsparticles"; 
import './index.css';

function App() {
  const [init, setInit] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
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
      { text: 'LAUNCH! 🚀', delay: 3500, freq: 300, anim: 'anim-blast', isBlast: true, duration: 1.5 }
    ];
    
    sequence.forEach(step => {
      setTimeout(() => {
        // Trigger reflow for animation reset
        setAnimClass('');
        setTimeout(() => {
          setCountdownText(step.text);
          setAnimClass(step.anim);
          playBeep(step.freq, step.isBlast ? 'sawtooth' : 'sine', step.duration);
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
      <div className={`launch-overlay ${isLaunching ? 'active' : ''}`}>
        <div className={`launch-text ${animClass}`}>{countdownText}</div>
      </div>
    </>
  );
}

export default App;
