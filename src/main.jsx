import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { DiaryProvider } from './hooks/useDiary.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <DiaryProvider>
      <App />
    </DiaryProvider>
  </React.StrictMode>,
)
