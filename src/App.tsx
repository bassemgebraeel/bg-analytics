import { Suspense, lazy } from 'react';
import './index.css';
import { SplineBackground } from './components/SplineBackground';

const Scene = lazy(() => import('./components/Scene'));

function App() {
    return (
        <>
            <header style={{ padding: '3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 900, color: 'var(--color-cyan)', textShadow: 'var(--glow-cyan)' }}>BG // SYSTEMS</h1>
                </div>
                <nav style={{ display: 'flex', gap: '3rem' }}>
                    <a href="#portfolio" className="futuristic-btn">Portfolio</a>
                    <a href="#blog" className="futuristic-btn">Blog</a>
                </nav>
            </header>

            <main style={{ flex: 1, position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', background: '#050A1A' }}>
                <SplineBackground />

                {/* Hero Content Layer */}
                <div style={{ position: 'absolute', bottom: '10%', right: '10%', zIndex: 5, pointerEvents: 'none', textAlign: 'right' }}>
                    <h2 style={{ fontSize: '6rem', fontWeight: 900, margin: '0 0 0.5rem 0', lineHeight: 0.85, color: '#FFFFFF' }}>DATA<br /><span style={{ color: 'var(--color-cyan)', textShadow: 'var(--glow-cyan)' }}>ARCHITECT</span></h2>
                    <p style={{
                        fontSize: '0.9rem',
                        color: 'rgba(255, 255, 255, 0.4)',
                        maxWidth: '500px',
                        marginLeft: 'auto',
                        lineHeight: '1.6',
                        textTransform: 'uppercase',
                        letterSpacing: '8px'
                    }}>
                        Synthesizing intelligence into scalable reality.
                    </p>
                </div>

                {/* Experimental Hint */}
                <div style={{ position: 'absolute', bottom: '5%', left: '5%', zIndex: 5, pointerEvents: 'none', opacity: 0.3 }}>
                    <p style={{ fontSize: '0.65rem', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--color-cyan)' }}>Core: [Interactive] / Field: [Influencer]</p>
                </div>

                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2 }}>
                    <Suspense fallback={<div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#050A1A', color: 'var(--color-cyan)' }}>INITIALIZING INTERFACE...</div>}>
                        <Scene />
                    </Suspense>
                </div>
            </main>
        </>
    );
}

export default App;
