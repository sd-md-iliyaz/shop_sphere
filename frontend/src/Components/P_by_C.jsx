import React, { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'

const P_by_C = () => {
  const { id } = useParams()
  const [product, setProduct] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [addedId, setAddedId] = useState(null)
  const { cart, setCart } = useContext(CartContext)

  useEffect(() => {
    const getCategory = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await axiosInstance.get(`products/?category=${id}`)
        setProduct(Array.isArray(response.data) ? response.data : [])
      } catch (err) {
        console.log(err)
        setError('Unable to load category products right now.')
      } finally {
        setLoading(false)
      }
    }
    getCategory()
  }, [id])

  const addToCart = (p) => {
    const existingCart = cart.find((c) => c.id === p.id)
    const updatedCart = existingCart
      ? cart.map((item) => (item.id === p.id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...cart, { ...p, quantity: 1 }]
    setCart(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    setAddedId(p.id)
    window.setTimeout(() => setAddedId((prev) => (prev === p.id ? null : prev)), 1000)
  }

  return (
    <div className='min-h-screen flex flex-col bg-slate-50/40'>
      <Header />
      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='flex flex-wrap items-center justify-between gap-3 mb-6'>
          <h1 className='text-2xl sm:text-3xl font-bold text-slate-900'>Category Products</h1>
          <Link to='/' className='text-sm font-medium text-orange-600 hover:underline'>
            ← Back to Home
          </Link>
        </div>

        {loading ? (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5'>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className='border border-slate-200 rounded-xl p-4 bg-white animate-pulse space-y-3'>
                <div className='h-44 w-full bg-slate-200 rounded-lg' />
                <div className='h-4 w-3/4 bg-slate-200 rounded' />
                <div className='h-4 w-1/3 bg-slate-200 rounded' />
                <div className='h-9 w-full bg-slate-200 rounded-lg' />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className='rounded-xl border border-red-200 bg-red-50 p-6 text-center max-w-md mx-auto'>
            <p className='text-sm text-red-700'>{error}</p>
          </div>
        ) : product.length === 0 ? (
          <div className='rounded-xl border border-slate-200 bg-white p-10 text-center'>
            <p className='text-slate-500'>No products found in this category.</p>
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5'>
            {product.map((p) => (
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

export default P_by_C
