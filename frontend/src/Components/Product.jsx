import React, { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'

const Product = () => {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [added, setAdded] = useState(false)
  const { id } = useParams()
  const { cart, setCart } = useContext(CartContext)

  useEffect(() => {
    const getProduct = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await axiosInstance.get(`products/${id}/`)
        setProduct(response.data)
      } catch (err) {
        console.log(err)
        setError('Unable to load product details right now.')
      } finally {
        setLoading(false)
      }
    }
    getProduct()
  }, [id])

  const addToCart = (item) => {
    const existingCart = cart.find((c) => c.id === item.id)
    const updatedCart = existingCart
      ? cart.map((c) => (c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c))
      : [...cart, { ...item, quantity: 1 }]
    setCart(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1200)
  }

  const increaseCart = (itemId) => {
    const updatedQuantity = cart.map((item) =>
      item.id === itemId ? { ...item, quantity: item.quantity + 1 } : item
    )
    setCart(updatedQuantity)
    localStorage.setItem('cart', JSON.stringify(updatedQuantity))
  }

  const decreaseCart = (itemId) => {
    const updatedQuantity = cart.map((item) =>
      item.id === itemId ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item
    )
    setCart(updatedQuantity)
    localStorage.setItem('cart', JSON.stringify(updatedQuantity))
  }

  const cartItem = product ? cart.find((c) => c.id === product.id) : null

  return (
    <div className='min-h-screen flex flex-col bg-slate-50/40'>
      <Header />
      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12'>
        <Link to='/' className='inline-block text-sm text-slate-600 hover:text-orange-600 mb-6 transition-colors'>
          ← Back to products
        </Link>

        {loading ? (
          <div className='flex flex-col md:flex-row gap-10 animate-pulse'>
            <div className='w-full md:w-[420px] h-80 sm:h-[400px] bg-slate-200 rounded-xl shrink-0' />
            <div className='flex-1 space-y-4'>
              <div className='h-8 w-2/3 bg-slate-200 rounded' />
              <div className='h-5 w-32 bg-slate-200 rounded' />
              <div className='h-8 w-28 bg-slate-200 rounded' />
              <div className='h-24 w-full bg-slate-200 rounded' />
              <div className='h-11 w-44 bg-slate-200 rounded-lg' />
            </div>
          </div>
        ) : error || !product ? (
          <div className='rounded-xl border border-red-200 bg-red-50 p-8 text-center max-w-md mx-auto'>
            <p className='text-sm text-red-700 mb-4'>{error || 'Product not found.'}</p>
            <Link to='/' className='inline-block py-2 px-5 bg-orange-600 text-white rounded-lg hover:bg-orange-500 text-sm'>
              Go Home
            </Link>
          </div>
        ) : (
          <div className='bg-white border border-slate-200 rounded-2xl shadow-sm p-5 sm:p-8 lg:p-10 flex flex-col md:flex-row gap-8 lg:gap-12 items-start'>
            <div className='w-full md:w-[420px] lg:w-[460px] h-72 sm:h-96 md:h-[420px] bg-slate-50 border border-slate-200 rounded-xl p-6 flex items-center justify-center shrink-0'>
              <img
                src={product.p_image}
                alt={product.p_name}
                className='h-full w-full object-contain'
              />
            </div>

            <div className='flex flex-col flex-1 w-full'>
              <h1 className='text-2xl sm:text-3xl font-bold text-slate-900 mb-2'>{product.p_name}</h1>
              <p className='mb-3 text-sm sm:text-base'>
                {product.rating}{' '}
                {[1, 2, 3, 4, 5].map((s) => (
                  <span
                    key={s}
                    className={
                      product.rating >= s
                        ? 'text-yellow-400'
                        : product.rating >= s - 0.5
                          ? 'bg-gradient-to-r from-yellow-400 from-50% to-gray-300 to-50% bg-clip-text text-transparent'
                          : 'text-gray-300'
                    }
                  >
                    ★
                  </span>
                ))}
              </p>

              <p className='text-3xl font-bold pb-4 mb-4 border-b border-slate-200 text-blue-600'>
                ₹{product.p_price}
              </p>

              <p className='text-slate-700 leading-relaxed mb-6 text-sm sm:text-base'>
                {product.description}
              </p>

              <p className='text-sm mb-6'>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full font-medium ${
                    product.stock > 0
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {product.stock > 0 ? `In stock: ${product.stock}` : 'Out of stock'}
                </span>
              </p>

              <div className='flex flex-wrap items-center gap-4'>
                {cartItem && (
                  <div className='inline-flex items-center'>
                    <span className='mr-2.5 text-sm font-medium text-slate-700'>Quantity:</span>
                    <button
                      type='button'
                      onClick={() => decreaseCart(product.id)}
                      className='h-9 w-9 rounded-l-lg border border-slate-300 hover:bg-slate-100 font-medium transition-colors'
                    >
                      -
                    </button>
                    <span className='h-9 w-11 border-y border-slate-300 inline-flex items-center justify-center text-sm font-semibold bg-white'>
                      {cartItem.quantity}
                    </span>
                    <button
                      type='button'
                      onClick={() => increaseCart(product.id)}
                      className='h-9 w-9 rounded-r-lg border border-slate-300 hover:bg-slate-100 font-medium transition-colors'
                    >
                      +
                    </button>
                  </div>
                )}

                <button
                  type='button'
                  disabled={product.stock === 0}
                  className={`py-2.5 px-7 border rounded-lg transition-colors duration-150 whitespace-nowrap font-semibold text-sm disabled:opacity-50 ${
                    added
                      ? 'bg-green-600 border-green-600 text-white'
                      : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
                  }`}
                  onClick={() => addToCart(product)}
                >
                  {added ? '✓ Added to cart' : '🛒 Add to cart'}
                </button>

                {cartItem && (
                  <Link
                    to='/cart'
                    className='py-2.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-sm font-medium transition-colors'
                  >
                    View Cart ({cartItem.quantity})
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default Product
