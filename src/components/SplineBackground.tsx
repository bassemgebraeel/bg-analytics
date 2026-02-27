import Spline from '@splinetool/react-spline';

export function SplineBackground() {
    return (
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.6, pointerEvents: 'none' }}>
            <Spline scene="https://prod.spline.design/6Wq1Q7YGyWf8Z9eR/scene.splinecode" />
        </div>
    );
}
