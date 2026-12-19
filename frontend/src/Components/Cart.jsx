import React, { useContext } from 'react'
import { CartContext } from '../Context/CartProvider'
import Header from './Header'
import { Link } from 'react-router-dom'
import { AuthContext } from '../Context/Authprovider'

const Cart = () => {
  const { cart, setCart } = useContext(CartContext)
  const { isLoggedIn } = useContext(AuthContext)

  const removeItem = (id) => {
    const updatedCart = cart.filter((c) => c.id !== id)
    setCart(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
  }

  const increaseCart = (id) => {
    const updatedQuantity = cart.map((item) =>
      item.id === id ? { ...item, quantity: item.quantity + 1 } : item
    )
    setCart(updatedQuantity)
    localStorage.setItem('cart', JSON.stringify(updatedQuantity))
  }

  const decreaseCart = (id) => {
    const updatedQuantity = cart.map((item) =>
      item.id === id ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item
    )
    setCart(updatedQuantity)
    localStorage.setItem('cart', JSON.stringify(updatedQuantity))
  }

  const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0)
  const totalSubtotal = cart.reduce((total, item) => total + item.quantity * item.p_price, 0)

  const handleClick = (e) => {
    if (!isLoggedIn) {
      e.preventDefault()
      alert('Please login first')
    }
  }

  return (
    <>
      <Header />
      <div className='mx-6 md:mx-14 min-h-screen py-8'>
        <h1 className='text-3xl font-bold mb-8'>Shopping Cart</h1>
        {cart.length === 0 ? (
          <div className='space-y-4'>
            <p className='text-lg text-slate-600'>Your cart is empty.</p>
            <Link to='/' className='inline-block py-2 px-5 bg-orange-600 text-white rounded-md hover:bg-orange-500'>
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className='flex flex-col lg:flex-row gap-10 items-start'>
            <div className='overflow-x-auto flex-1 w-full'>
              <table className='w-full text-left border-collapse'>
                <thead>
                  <tr className='border-b border-slate-300'>
                    <th className='py-3 px-4'>PRODUCT</th>
                    <th className='py-3 px-4'>PRICE</th>
                    <th className='py-3 px-4'>QUANTITY</th>
                    <th className='py-3 px-4'>SUBTOTAL</th>
                    <th className='py-3 px-4'>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((c) => (
                    <tr key={c.id} className='border-b border-slate-200'>
                      <td className='py-3 px-4'>
                        <div className='flex items-center gap-3'>
                          <img src={c.p_image} alt={c.p_name} className='h-20 w-20 object-contain' />
                          <span className='font-medium'>{c.p_name}</span>
                        </div>
                      </td>
                      <td className='py-3 px-4 whitespace-nowrap'>₹{c.p_price}</td>
                      <td className='py-3 px-4'>
                        <div className='inline-flex items-center'>
                          <button
                            type='button'
                            className='h-7 w-8 border border-slate-400 hover:bg-slate-200'
                            onClick={() => decreaseCart(c.id)}
                          >
                            -
                          </button>
                          <span className='h-7 w-9 border-y border-slate-400 inline-flex items-center justify-center'>
                            {c.quantity}
                          </span>
                          <button
                            type='button'
                            className='h-7 w-8 border border-slate-400 hover:bg-slate-200'
                            onClick={() => increaseCart(c.id)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className='py-3 px-4 whitespace-nowrap font-medium'>₹{c.p_price * c.quantity}</td>
                      <td className='py-3 px-4'>
                        <button
                          type='button'
                          className='py-1.5 px-3 bg-red-600 text-white rounded-md hover:bg-red-500 text-sm'
                          onClick={() => removeItem(c.id)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className='bg-slate-50 border border-slate-200 rounded-xl p-6 w-full lg:w-80 shrink-0'>
              <h2 className='text-2xl font-bold mb-6'>Order Summary</h2>
              <div className='space-y-3 text-sm'>
                <div className='flex justify-between'>
                  <span>Subtotal ({totalQuantity} items)</span>
                  <span>₹{totalSubtotal}</span>
                </div>
                <div className='flex justify-between'>
                  <span>Shipping</span>
                  <span className='text-green-600'>Free</span>
                </div>
                <hr />
                <div className='flex justify-between text-xl font-bold pt-2'>
                  <span>Total</span>
                  <span className='text-orange-600'>₹{totalSubtotal}</span>
                </div>
              </div>
              <div className='flex flex-col gap-3 mt-6'>
                <Link
                  className='w-full text-center py-3 px-6 bg-orange-600 text-white rounded-lg hover:bg-orange-500 font-medium whitespace-nowrap'
                  onClick={handleClick}
                  to='/checkout'
                >
                  Proceed to Checkout
                </Link>
                <Link
                  className='w-full text-center py-3 px-6 rounded-lg border border-slate-400 hover:bg-slate-200 font-medium whitespace-nowrap'
                  to='/'
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default Cart
