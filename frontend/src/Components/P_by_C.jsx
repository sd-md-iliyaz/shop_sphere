import React, { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from './Header'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'

const P_by_C = () => {
  const { id } = useParams()
  const [product, setProduct] = useState([])
  const { cart, setCart } = useContext(CartContext)

  useEffect(() => {
    const getCategory = async () => {
      try {
        const response = await axiosInstance.get(`products/?category=${id}`)
        setProduct(response.data)
      } catch (error) {
        console.log(error)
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
  }

  return (
    <>
      <Header />
      <div className='mx-6 md:mx-14 min-h-screen py-6'>
        <h1 className='text-2xl font-bold mb-6'>Category Products</h1>
        {product.length === 0 ? (
          <p className='text-slate-500'>No products found in this category.</p>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5'>
            {product.map((p) => (
              <div
                key={p.id}
                className='border border-slate-300 shadow hover:shadow-xl duration-300 rounded-md p-3 flex flex-col justify-between bg-white'
              >
                <Link to={`/product/${p.id}`}>
                  <img src={p.p_image} alt={p.p_name} className='h-48 w-full object-contain my-2' />
                  <p className='my-2 font-medium'>{p.p_name}</p>
                  <p className='font-bold my-1'>₹{p.p_price}</p>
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
    </>
  )
}

export default P_by_C
