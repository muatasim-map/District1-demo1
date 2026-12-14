// Web entry point: fonts, design tokens and the app shell.
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@fontsource-variable/sofia-sans-condensed'
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css'
import '@fontsource/source-code-pro/latin-600.css'
import '@fontsource/exo/latin-500.css'
import '@fontsource/exo/latin-700.css'
import './style.css'
import { applyTokens } from './design/web/applyTokens'
import { App } from './app/App.jsx'

applyTokens()
createRoot(document.getElementById('root')).render(<App/>)
