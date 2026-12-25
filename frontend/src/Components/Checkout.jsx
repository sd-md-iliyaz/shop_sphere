import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import { CartContext } from '../Context/CartProvider'
import security from '../assets/security.png'
import payment from '../assets/payment.png'
import axiosInstance from '../../axiosInstance'

const formatApiError = (error, fallback = 'Order failed') => {
  const data = error?.response?.data
  const raw = data?.details || data?.error || data?.detail
  if (!raw) return fallback
  if (typeof raw === 'string') return raw
  if (typeof raw === 'object') return raw.description || JSON.stringify(raw)
  return String(raw)
}

const Checkout = () => {
  const { cart, setCart } = useContext(CartContext)
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const totalQuantity = cart.reduce((a, b) => a + b.quantity, 0)
  const totalCost = cart.reduce((a, b) => a + b.p_price * b.quantity, 0)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
    payment_method: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const clearCart = () => {
    setCart([])
    localStorage.removeItem('cart')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (cart.length === 0 || isSubmitting) return

    const orderData = {
      ...formData,
      items: cart.map((c) => ({
        product: c.id,
        quantity: c.quantity,
      })),
    }

    setIsSubmitting(true)
    try {
      if (formData.payment_method === 'online') {
        if (!window.Razorpay) {
          alert('Razorpay Checkout script failed to load. Please refresh and try again.')
          setIsSubmitting(false)
          return
        }

        const response = await axiosInstance.post('create-razorpay-order/', orderData)
        const { razorpay_order_id, razorpay_key, amount, currency, order_id } = response.data || {}

        if (!razorpay_order_id || !razorpay_key) {
          alert('Razorpay order could not be initialized. Please check server configuration.')
          setIsSubmitting(false)
          return
        }

        const options = {
          key: razorpay_key,
          amount,
          currency,
          name: 'ShopSphere',
          description: `Order #${order_id}`,
          order_id: razorpay_order_id,
          prefill: {
            name: formData.full_name,
            email: formData.email,
            contact: formData.phone,
          },
          theme: {
            color: '#3b82f6',
          },
          handler: async function (rzpResponse) {
            try {
              const verifyRes = await axiosInstance.post('verify-razorpay-payment/', {
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
              })
              alert(verifyRes.data.message)
              clearCart()
              navigate('/')
            } catch (verifyError) {
              console.error('Verification error:', verifyError)
              alert(formatApiError(verifyError, 'Payment verification failed'))
            } finally {
              setIsSubmitting(false)
            }
          },
          modal: {
            ondismiss: function () {
              setIsSubmitting(false)
            },
          },
        }

        const rzp = new window.Razorpay(options)
        rzp.on('payment.failed', function (failResponse) {
          console.error('Payment failed:', failResponse.error)
          alert(failResponse.error?.description || 'Payment failed. Please try again.')
          setIsSubmitting(false)
        })
        rzp.open()
        return
      }

      const response = await axiosInstance.post('orders/place/', orderData)
      alert(response.data.message)
      clearCart()
      setIsSubmitting(false)
      navigate('/')
    } catch (error) {
      console.log('Full error:', error)
      alert(formatApiError(error, 'Order failed'))
      setIsSubmitting(false)
    }
  }

  return (
    <div className='min-h-screen flex flex-col bg-slate-50/40'>
      <Header />

      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='mb-6'>
          <h1 className='text-2xl sm:text-3xl font-bold text-slate-900'>Checkout</h1>
          <p className='text-sm text-slate-600 mt-1'>Please fill in your details and place your order</p>
        </div>

        {cart.length === 0 ? (
          <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-10 text-center max-w-lg mx-auto space-y-4'>
            <p className='text-lg text-slate-600'>Your cart is empty.</p>
            <Link
              to='/'
              className='inline-block py-2.5 px-6 bg-orange-600 text-white rounded-lg hover:bg-orange-500 font-medium transition-colors'
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start'>
              {/* LEFT SIDE - CUSTOMER DETAILS */}
              <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-8'>
                <h2 className='text-xl sm:text-2xl font-bold text-slate-900 mb-5'>
                  Delivery Information
                </h2>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-1'>Full Name</label>
                    <input
                      type='text'
                      name='full_name'
                      value={formData.full_name}
                      onChange={handleChange}
                      required
                      placeholder='Enter full name'
                      className='w-full border border-slate-300 bg-white h-10 rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-1'>Email Address</label>
                    <input
                      type='email'
                      name='email'
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder='Enter email'
                      className='w-full border border-slate-300 bg-white h-10 rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-1'>Phone Number</label>
                    <input
                      type='tel'
                      name='phone'
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder='Enter phone'
                      className='w-full border border-slate-300 bg-white h-10 rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-1'>City</label>
                    <input
                      type='text'
                      name='city'
                      value={formData.city}
                      onChange={handleChange}
                      required
                      placeholder='Enter city'
                      className='w-full border border-slate-300 bg-white h-10 rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                    />
                  </div>

                  <div className='sm:col-span-2'>
                    <label className='block text-sm font-medium text-slate-700 mb-1'>Delivery Address</label>
                    <input
                      type='text'
                      name='address'
                      value={formData.address}
                      onChange={handleChange}
                      required
                      placeholder='Enter delivery address'
                      className='w-full border border-slate-300 bg-white h-10 rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                    />
                  </div>

                  <div>
                    <label className='block text-sm font-medium text-slate-700 mb-1'>Pin Code</label>
                    <input
                      type='text'
                      name='pincode'
                      value={formData.pincode}
                      onChange={handleChange}
                      required
                      placeholder='Enter pin code'
                      className='w-full border border-slate-300 bg-white h-10 rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                    />
                  </div>
                </div>

                <h2 className='text-xl sm:text-2xl font-bold text-slate-900 mt-8 mb-4'>
                  Payment Method
                </h2>

                <div className='space-y-3'>
                  <label
                    className={`flex items-center gap-3 cursor-pointer p-3.5 rounded-xl border transition-colors ${
                      formData.payment_method === 'cod'
                        ? 'border-blue-500 bg-blue-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type='radio'
                      name='payment_method'
                      value='cod'
                      checked={formData.payment_method === 'cod'}
                      onChange={handleChange}
                      required
                      className='accent-blue-600'
                    />
                    <img src={payment} className='h-10 w-10 p-1.5 shrink-0' alt='' />
                    <span>
                      <b className='text-slate-900'>Cash on Delivery</b>
                      <br />
                      <small className='text-slate-500'>Pay when you receive your order</small>
                    </span>
                  </label>

                  <label
                    className={`flex items-center gap-3 cursor-pointer p-3.5 rounded-xl border transition-colors ${
                      formData.payment_method === 'online'
                        ? 'border-blue-500 bg-blue-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type='radio'
                      name='payment_method'
                      value='online'
                      checked={formData.payment_method === 'online'}
                      onChange={handleChange}
                      className='accent-blue-600'
                    />
                    <img src={payment} className='h-10 w-10 p-1.5 shrink-0' alt='' />
                    <span>
                      <b className='text-slate-900'>Online Payment</b>
                      <br />
                      <small className='text-slate-500'>Pay securely using UPI, cards, etc.</small>
                    </span>
                  </label>
                </div>
              </div>

              {/* RIGHT SIDE - ORDER SUMMARY */}
              <div className='bg-white border border-slate-200 shadow-sm rounded-xl p-5 sm:p-8 h-fit lg:sticky lg:top-24'>
                <h2 className='text-xl sm:text-2xl font-bold text-slate-900 mb-5'>
                  Order Summary
                </h2>

                <div className='divide-y divide-slate-100'>
                  {cart.map((c) => (
                    <div key={c.id} className='flex items-center justify-between gap-3 py-3.5'>
                      <div className='flex items-center gap-3 min-w-0'>
                        <img
                          src={c.p_image}
                          alt={c.p_name}
                          className='h-14 w-14 sm:h-16 sm:w-16 object-contain bg-slate-50 border border-slate-200 rounded-lg p-1 shrink-0'
                        />
                        <div className='min-w-0'>
                          <p className='font-semibold text-slate-800 truncate'>{c.p_name}</p>
                          <small className='text-slate-500'>Qty: {c.quantity}</small>
                        </div>
                      </div>
                      <p className='font-bold text-slate-900 whitespace-nowrap'>
                        ₹{c.p_price * c.quantity}
                      </p>
                    </div>
                  ))}
                </div>

                <div className='space-y-3 mt-5 pt-4 border-t border-slate-200 text-sm text-slate-700'>
                  <div className='flex justify-between'>
                    <p>Subtotal ({totalQuantity} items)</p>
                    <p className='font-medium'>₹{totalCost}</p>
                  </div>

                  <div className='flex justify-between'>
                    <p>Delivery Charges</p>
                    <p className='text-green-600 font-medium'>Free</p>
                  </div>

                  <hr className='border-slate-200' />

                  <div className='flex justify-between text-xl font-bold text-slate-900'>
                    <p>Total Amount</p>
                    <p className='text-orange-600'>₹{totalCost}</p>
                  </div>
                </div>

                <div className='flex items-center mt-6 bg-green-50 border border-green-200 rounded-lg p-3'>
                  <img src={security} className='w-8 h-8 mr-3 shrink-0' alt='' />
                  <p className='text-green-700 text-xs sm:text-sm'>
                    <b>Secure Checkout</b>
                    <br />
                    <small>Your data is safe and encrypted</small>
                  </p>
                </div>

                <button
                  type='submit'
                  disabled={cart.length === 0 || isSubmitting}
                  className='w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold mt-6 rounded-lg transition-colors disabled:opacity-50'
                >
                  {isSubmitting
                    ? 'Processing...'
                    : formData.payment_method === 'online'
                      ? 'Pay Now'
                      : 'Place Order'}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default Checkout
