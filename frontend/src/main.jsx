import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import CartProvider from './Context/CartProvider.jsx'
import Authprovider from './Context/Authprovider.jsx'
import ToastProvider from './Context/ToastProvider.jsx'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Authprovider>
      <CartProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </CartProvider>
    </Authprovider>
  </BrowserRouter>,
)
