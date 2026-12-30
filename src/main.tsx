import {createRoot} from 'react-dom/client';import {MotionConfig} from 'framer-motion';
import '@fontsource-variable/plus-jakarta-sans';import './style.css';import App from './App';import {PlayerProvider} from './player';
createRoot(document.getElementById('root')!).render(<MotionConfig reducedMotion="user"><PlayerProvider><App/></PlayerProvider></MotionConfig>);
if(import.meta.env.PROD&&!('Capacitor' in window&&(window as any).Capacitor.isNativePlatform())&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js');
