import Home from './Components/Home'
import {Routes,Route,Navigate} from 'react-router-dom'
import Cart from './Components/Cart'
import Product from './Components/Product'
import Register from './Components/Register'
import Login from './Components/Login'
import Checkout from './Components/Checkout'
import P_by_C from './Components/P_by_C'
import Profile from './Components/Profile'

function App(){
  return (
    <>
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/cart' element={<Cart/>}/>
        <Route path='/product/:id' element={<Product/>}/>
        <Route path='/register' element={<Register/>} />
        <Route path='/login' element={<Login/>}/>
        <Route path='/checkout' element={<Checkout/>}/>
        <Route path='/category/:id' element={<P_by_C/>}/>
        <Route path='/profile' element={<Profile/>}/>
        <Route path='*' element={<Navigate to='/' replace />}/>
      </Routes>
    </>
  )
}
export default App 