import { createRoot } from 'react-dom/client'
import 'blaze-slider/dist/blaze.css'
import '../../style.css'
import { App } from './app'

createRoot(document.getElementById('app')!).render(<App />)
