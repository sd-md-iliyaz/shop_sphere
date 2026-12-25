import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Header from './Header'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'

const Product = () => {
  const [product, setProduct] = useState(null)
  const { id } = useParams()
  const { cart, setCart } = useContext(CartContext)

  useEffect(() => {
    const getProduct = async () => {
      try {
        const response = await axiosInstance.get(`products/${id}/`)
        setProduct(response.data)
      } catch (error) {
        console.log(error)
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

  if (!product) {
    return (
      <>
        <Header />
        <div className='mx-6 md:mx-14 py-12 text-slate-500'>Loading product...</div>
      </>
    )
  }

  const cartItem = cart.find((c) => c.id === product.id)

  return (
    <>
      <Header />
      <div className='mx-6 md:mx-14 min-h-screen py-10'>
        <div className='flex flex-col md:flex-row gap-12 items-start'>
          <img
            src={product.p_image}
            alt={product.p_name}
            className='w-full md:w-[450px] h-[400px] object-contain bg-white border border-slate-200 rounded-lg p-4'
          />
          <div className='flex flex-col flex-1'>
            <h1 className='text-3xl font-bold mb-2'>{product.p_name}</h1>
            <p className='mb-3'>
              {product.rating}{' '}
              {[1, 2, 3, 4, 5].map((s) => (
                <span
                  key={s}
                  className={
                    product.rating >= s
                      ? 'text-yellow-400'
                      : product.rating >= s - 0.5
                        ? 'bg-gradient-to-r from-yellow-400 from-50% to-gray-400 to-50% bg-clip-text text-transparent'
                        : 'text-gray-400'
                  }
                >
                  ★
                </span>
              ))}
            </p>
            <p className='text-3xl font-bold pb-4 text-blue-600'>₹{product.p_price}</p>
            <p className='text-slate-700 leading-relaxed mb-6'>{product.description}</p>
            <p className='text-sm text-slate-500 mb-4'>In stock: {product.stock}</p>

            <div className='flex flex-wrap items-center gap-4'>
              {cartItem && (
                <div className='inline-flex items-center'>
                  <span className='mr-2 text-sm font-medium'>Quantity:</span>
                  <button
                    type='button'
                    onClick={() => decreaseCart(product.id)}
                    className='h-8 w-9 border border-slate-400 hover:bg-slate-200'
                  >
                    -
                  </button>
                  <span className='h-8 w-10 border-y border-slate-400 inline-flex items-center justify-center'>
                    {cartItem.quantity}
                  </span>
                  <button
                    type='button'
                    onClick={() => increaseCart(product.id)}
                    className='h-8 w-9 border border-slate-400 hover:bg-slate-200'
                  >
                    +
                  </button>
                </div>
              )}
              <button
                type='button'
                className='py-2 px-7 border border-orange-600 text-orange-600 hover:bg-orange-500 hover:text-white rounded-md duration-150 whitespace-nowrap font-medium'
                onClick={() => addToCart(product)}
              >
                🛒 Add to cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Product
