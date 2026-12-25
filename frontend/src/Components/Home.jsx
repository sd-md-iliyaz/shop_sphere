import React, { useContext, useEffect, useState } from 'react'
import Header from './Header'
import suzume from '../assets/suzume.jpg'
import { Link, useSearchParams } from 'react-router-dom'
import Footer from './Footer'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'

function Home() {
  const [product, setProduct] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewall, setViewall] = useState(false)
  const [addedId, setAddedId] = useState(null)
  const [searchparams] = useSearchParams()
  const query = searchparams.get('search') || ''
  const { cart, setCart } = useContext(CartContext)

  const addToCart = (p) => {
    const existingcart = cart.find((item) => item.id === p.id)
    const updatedCart = existingcart
      ? cart.map((item) => (item.id === p.id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...cart, { ...p, quantity: 1 }]
    setCart(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    setAddedId(p.id)
    window.setTimeout(() => setAddedId((prev) => (prev === p.id ? null : prev)), 1000)
  }

  const getProduct = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await axiosInstance.get('products/')
      setProduct(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      console.log(err)
      setError('Unable to load products right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    axiosInstance
      .get('products/')
      .then((response) => {
        if (active) setProduct(Array.isArray(response.data) ? response.data : [])
      })
      .catch((err) => {
        console.log(err)
        if (active) setError('Unable to load products right now. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredProducts = query
    ? product.filter((p) => p.p_name.toLowerCase().includes(query.toLowerCase()))
    : product
  const displayedProducts = viewall || query ? filteredProducts : filteredProducts.slice(0, 5)

  return (
    <div className='min-h-screen flex flex-col bg-slate-50/40'>
      <Header />
      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8'>
        {/* Hero Banner */}
        <div
          className='relative h-52 sm:h-72 md:h-80 lg:h-96 bg-blue-500 bg-cover bg-center rounded-b-xl overflow-hidden shadow-md'
          style={{ backgroundImage: `url(${suzume})` }}
        >
          <div className='absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent' />
        </div>

        {/* Section Header */}
        <div className='flex flex-wrap justify-between items-center gap-3 my-7'>
          <div>
            <h1 className='text-xl sm:text-2xl font-bold text-slate-900'>
              {query ? `Search results for "${query}"` : 'Featured Products'}
            </h1>
            {!loading && !error && (
              <p className='text-xs sm:text-sm text-slate-500 mt-0.5'>
                {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} available
              </p>
            )}
          </div>
          {!query && filteredProducts.length > 5 && (
            <button
              type='button'
              className='text-sm font-semibold text-orange-600 hover:text-orange-700 hover:underline transition-colors'
              onClick={() => setViewall(!viewall)}
            >
              {viewall ? 'Show less' : 'View all'}
            </button>
          )}
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5'>
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className='border border-slate-200 rounded-xl p-4 bg-white animate-pulse space-y-3'
              >
                <div className='h-44 w-full bg-slate-200 rounded-lg' />
                <div className='h-4 w-3/4 bg-slate-200 rounded' />
                <div className='h-4 w-1/3 bg-slate-200 rounded' />
                <div className='h-9 w-full bg-slate-200 rounded-lg' />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className='rounded-xl border border-red-200 bg-red-50 p-6 text-center max-w-md mx-auto my-8'>
            <p className='text-sm text-red-700 mb-4'>{error}</p>
            <button
              type='button'
              onClick={getProduct}
              className='py-2 px-5 bg-orange-600 text-white rounded-lg hover:bg-orange-500 text-sm font-medium transition-colors'
            >
              Retry
            </button>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className='rounded-xl border border-slate-200 bg-white p-10 text-center'>
            <p className='text-slate-500'>No products found.</p>
          </div>
        ) : (
          <div
            className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5'
            id='products'
          >
            {displayedProducts.map((p) => (
              <div
                key={p.id}
                className='group border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 rounded-xl p-3.5 flex flex-col justify-between bg-white'
              >
                <Link to={`/product/${p.id}`} className='flex flex-col flex-1'>
                  <div className='h-48 w-full bg-slate-50 rounded-lg p-2 flex items-center justify-center overflow-hidden mb-3'>
                    <img
                      src={p.p_image}
                      alt={p.p_name}
                      className='h-full w-full object-contain group-hover:scale-105 transition-transform duration-300'
                    />
                  </div>
                  <p className='font-medium text-slate-800 line-clamp-2 group-hover:text-orange-600 transition-colors'>
                    {p.p_name}
                  </p>
                  <p className='font-bold text-lg text-slate-900 mt-auto pt-2'>₹{p.p_price}</p>
                  <p className='text-sm text-slate-600 mt-1'>
                    {p.rating}{' '}
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={
                          p.rating >= s
                            ? 'text-yellow-400'
                            : p.rating >= s - 0.5
                              ? 'bg-gradient-to-r from-yellow-400 from-50% to-gray-300 to-50% bg-clip-text text-transparent'
                              : 'text-gray-300'
                        }
                      >
                        ★
                      </span>
                    ))}
                  </p>
                </Link>
                <button
                  type='button'
                  className={`w-full py-2 px-4 border mt-3 rounded-lg transition-colors duration-150 whitespace-nowrap text-sm font-semibold ${
                    addedId === p.id
                      ? 'bg-green-600 border-green-600 text-white'
                      : 'border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white'
                  }`}
                  onClick={() => addToCart(p)}
                >
                  {addedId === p.id ? '✓ Added' : '🛒 Add to cart'}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default Home
