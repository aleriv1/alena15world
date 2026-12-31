import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import '@fontsource/caveat/cyrillic-600.css'
import '@fontsource/caveat/latin-600.css'
import '@fontsource/pangolin/cyrillic-400.css'
import '@fontsource/pangolin/latin-400.css'
import './flowers.css'

import App from './App.jsx'
import { store } from './store/store.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
)
