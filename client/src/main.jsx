import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/playfair-display/latin-500-italic.css'
import './style.css'
import './workspace.css'
import App from './App'
import { AuthProvider } from './context/AuthContext'

createRoot(document.getElementById('root')).render(
  <RouterProvider router={createBrowserRouter([{path:'*',element:<AuthProvider><App/></AuthProvider>}])}/>
)


