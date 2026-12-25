import React, { useContext } from 'react'
import { CartContext } from '../Context/CartProvider'
import Header from './Header'
import Footer from './Footer'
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
    <div className='min-h-screen flex flex-col bg-slate-50/40'>
      <Header />
      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <h1 className='text-2xl sm:text-3xl font-bold text-slate-900 mb-6 sm:mb-8'>Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-10 text-center max-w-lg mx-auto space-y-4'>
            <p className='text-lg text-slate-600'>Your cart is empty.</p>
            <Link
              to='/'
              className='inline-block py-2.5 px-6 bg-orange-600 text-white rounded-lg hover:bg-orange-500 font-medium transition-colors'
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className='flex flex-col lg:flex-row gap-8 items-start'>
            <div className='flex-1 w-full bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden'>
              <div className='overflow-x-auto'>
                <table className='w-full text-left border-collapse min-w-[600px]'>
                  <thead className='bg-slate-50 text-xs uppercase tracking-wider text-slate-600'>
                    <tr className='border-b border-slate-200'>
                      <th className='py-3.5 px-4'>Product</th>
                      <th className='py-3.5 px-4'>Price</th>
                      <th className='py-3.5 px-4'>Quantity</th>
                      <th className='py-3.5 px-4'>Subtotal</th>
                      <th className='py-3.5 px-4'>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cart.map((c) => (
                      <tr key={c.id} className='border-b border-slate-100 last:border-b-0 hover:bg-slate-50/60 transition-colors'>
                        <td className='py-4 px-4'>
                          <Link to={`/product/${c.id}`} className='flex items-center gap-3 group'>
                            <img
                              src={c.p_image}
                              alt={c.p_name}
                              className='h-16 w-16 sm:h-20 sm:w-20 object-contain bg-slate-50 border border-slate-200 rounded-lg p-1.5 shrink-0'
                            />
                            <span className='font-medium text-slate-800 group-hover:text-orange-600 transition-colors'>
                              {c.p_name}
                            </span>
                          </Link>
                        </td>
                        <td className='py-4 px-4 whitespace-nowrap text-slate-700'>₹{c.p_price}</td>
                        <td className='py-4 px-4'>
                          <div className='inline-flex items-center'>
                            <button
                              type='button'
                              className='h-8 w-8 rounded-l-lg border border-slate-300 hover:bg-slate-100 transition-colors'
                              onClick={() => decreaseCart(c.id)}
                            >
                              -
                            </button>
                            <span className='h-8 w-9 border-y border-slate-300 inline-flex items-center justify-center text-sm font-medium bg-white'>
                              {c.quantity}
                            </span>
                            <button
                              type='button'
                              className='h-8 w-8 rounded-r-lg border border-slate-300 hover:bg-slate-100 transition-colors'
                              onClick={() => increaseCart(c.id)}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className='py-4 px-4 whitespace-nowrap font-semibold text-slate-900'>
                          ₹{c.p_price * c.quantity}
                        </td>
                        <td className='py-4 px-4'>
                          <button
                            type='button'
                            className='py-1.5 px-3 bg-red-600 text-white rounded-lg hover:bg-red-500 text-sm font-medium transition-colors'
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
            </div>

            <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-6 w-full lg:w-80 shrink-0 lg:sticky lg:top-24'>
              <h2 className='text-xl font-bold text-slate-900 mb-5'>Order Summary</h2>
              <div className='space-y-3 text-sm text-slate-700'>
                <div className='flex justify-between'>
                  <span>Subtotal ({totalQuantity} items)</span>
                  <span className='font-medium'>₹{totalSubtotal}</span>
                </div>
                <div className='flex justify-between'>
                  <span>Shipping</span>
                  <span className='text-green-600 font-medium'>Free</span>
                </div>
                <hr className='border-slate-200' />
                <div className='flex justify-between text-xl font-bold pt-1 text-slate-900'>
                  <span>Total</span>
                  <span className='text-orange-600'>₹{totalSubtotal}</span>
                </div>
              </div>
              {!isLoggedIn && (
                <p className='text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-4'>
                  Please <Link to='/login' className='font-semibold underline'>sign in</Link> before checkout.
                </p>
              )}
              <div className='flex flex-col gap-3 mt-6'>
                <Link
                  className='w-full text-center py-3 px-6 bg-orange-600 text-white rounded-lg hover:bg-orange-500 font-semibold whitespace-nowrap transition-colors'
                  onClick={handleClick}
                  to='/checkout'
                >
                  Proceed to Checkout
                </Link>
                <Link
                  className='w-full text-center py-2.5 px-6 rounded-lg border border-slate-300 hover:bg-slate-100 font-medium text-slate-700 whitespace-nowrap transition-colors'
                  to='/'
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default Cart
