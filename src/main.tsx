import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import './style.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('root not found')
}

ReactDOM.createRoot(root).render(
  <HashRouter>
    <App />
  </HashRouter>
)
