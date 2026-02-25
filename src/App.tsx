import { Suspense, lazy } from 'react';
import './index.css';

const Scene = lazy(() => import('./components/Scene'));

function App() {
    return (
        <>
            <header style={{ padding: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
                <div>
                    <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>BG Systems & Analytics</h1>
                </div>
                <nav style={{ display: 'flex', gap: '2rem' }}>
                    <a href="#portfolio" style={{ color: 'var(--color-text)', textDecoration: 'none', fontWeight: 500, transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color = 'var(--color-teal)'} onMouseOut={e => e.currentTarget.style.color = 'var(--color-text)'}>Portfolio</a>
                    <a href="#blog" style={{ color: 'var(--color-text)', textDecoration: 'none', fontWeight: 500, transition: 'color 0.2s' }} onMouseOver={e => e.currentTarget.style.color = 'var(--color-gold)'} onMouseOut={e => e.currentTarget.style.color = 'var(--color-text)'}>Blog</a>
                </nav>
            </header>

            <main style={{ flex: 1, position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', zIndex: 5, pointerEvents: 'none' }}>
                    <h2 style={{ fontSize: '3rem', fontWeight: 700, margin: '0 0 1rem 0' }}>Data Intelligence. <span style={{ color: 'var(--color-teal)' }}>Futurized.</span></h2>
                    <p style={{ fontSize: '1.25rem', color: 'rgba(255, 255, 255, 0.8)', maxWidth: '600px', margin: '0 auto' }}>Building the next generation of scalable, automated, and insightful systems.</p>
                </div>

                <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
                    <Suspense fallback={<div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading 3D Experience...</div>}>
                        <Scene />
                    </Suspense>
                </div>
            </main>
        </>
    );
}

export default App;
