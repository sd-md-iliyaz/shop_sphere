import React, { useContext, useEffect, useState } from 'react'
import Header from './Header'
import suzume from '../assets/suzume.jpg'
import { Link, useSearchParams } from 'react-router-dom'
import Footer from './Footer'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'

function Home() {
  const [product, setProduct] = useState([])
  const [viewall, setViewall] = useState(false)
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
  }

  useEffect(() => {
    const getProduct = async () => {
      try {
        const response = await axiosInstance.get('products/')
        setProduct(response.data)
      } catch (error) {
        console.log(error)
      }
    }
    getProduct()
  }, [])

  const filteredProducts = query
    ? product.filter((p) => p.p_name.toLowerCase().includes(query.toLowerCase()))
    : product
  const displayedProducts = viewall || query ? filteredProducts : filteredProducts.slice(0, 5)

  return (
    <>
      <Header />
      <div className='mx-6 md:mx-14 min-h-screen'>
        <div
          className='h-72 md:h-96 bg-blue-500 bg-cover bg-center rounded-b-lg'
          style={{ backgroundImage: `url(${suzume})` }}
        />

        <div className='flex justify-between items-center my-6'>
          <p className='text-xl font-bold'>
            {query ? `Search results for "${query}"` : 'Featured Products'}
          </p>
          {!query && (
            <button
              type='button'
              className='font-bold text-orange-600 hover:underline'
              onClick={() => setViewall(!viewall)}
            >
              {viewall ? 'Show less' : 'View all'}
            </button>
          )}
        </div>

        {displayedProducts.length === 0 ? (
          <p className='text-slate-500'>No products found.</p>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5' id='products'>
            {displayedProducts.map((p) => (
              <div
                key={p.id}
                className='border border-slate-300 shadow hover:shadow-xl duration-300 rounded-md p-3 flex flex-col justify-between bg-white'
              >
                <Link to={`/product/${p.id}`}>
                  <img src={p.p_image} alt={p.p_name} className='h-48 w-full object-contain my-2' />
                  <p className='my-2 font-medium'>{p.p_name}</p>
                  <p className='font-bold my-1'>₹{p.p_price}</p>
                  <p className='text-sm'>
                    {p.rating}{' '}
                    {[1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={
                          p.rating >= s
                            ? 'text-yellow-400'
                            : p.rating >= s - 0.5
                              ? 'bg-gradient-to-r from-yellow-400 from-50% to-gray-400 to-50% bg-clip-text text-transparent'
                              : 'text-gray-400'
                        }
                      >
                        ★
                      </span>
                    ))}
                  </p>
                </Link>
                <button
                  type='button'
                  className='w-full py-2 px-4 border border-orange-600 text-orange-600 mt-3 hover:bg-orange-500 hover:text-white rounded-md duration-150 whitespace-nowrap text-sm font-medium'
                  onClick={() => addToCart(p)}
                >
                  🛒 Add to cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  )
}

export default Home
