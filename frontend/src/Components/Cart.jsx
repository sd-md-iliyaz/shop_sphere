import React, { useContext } from 'react'
import { Link } from 'react-router-dom'
import { CartContext } from '../Context/CartProvider'
import { AuthContext } from '../Context/Authprovider'
import { useToast } from '../Context/ToastProvider'
import Header from './Header'
import Footer from './Footer'
import { formatPrice } from './ProductCard'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  LockIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  TrashIcon,
} from './Icons'

const Cart = () => {
  const { cart, setCart } = useContext(CartContext)
  const { isLoggedIn } = useContext(AuthContext)
  const { showToast } = useToast()

  const removeItem = (id) => {
    const updatedCart = cart.filter((c) => c.id !== id)
    setCart(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    showToast('Item removed from your bag')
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
    <div className='min-h-screen flex flex-col bg-surface-muted/40'>
      <Header />

      <main className='flex-1 container-page py-8 sm:py-12'>
        {/* Page Heading */}
        <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
              Your Bag
            </p>
            <h1 className='font-display text-3xl sm:text-4xl font-bold text-ink-900'>
              Shopping Cart
            </h1>
            {cart.length > 0 && (
              <p className='text-sm text-ink-500 mt-1'>
                {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'} in your bag
              </p>
            )}
          </div>
          {cart.length > 0 && (
            <Link
              to='/'
              className='inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors'
            >
              <ArrowLeftIcon className='w-4 h-4' />
              Continue Shopping
            </Link>
          )}
        </div>

        {cart.length === 0 ? (
          <div className='rounded-[28px] bg-white border border-ink-200/80 shadow-subtle p-12 sm:p-16 text-center max-w-xl mx-auto my-6 animate-fade-up'>
            <div className='h-16 w-16 rounded-2xl bg-surface-muted border border-ink-200/80 flex items-center justify-center mx-auto mb-5 text-ink-400'>
              <BagIcon className='w-7 h-7' />
            </div>
            <h2 className='font-display text-2xl font-bold text-ink-900 mb-2'>
              Your cart is empty
            </h2>
            <p className='text-sm text-ink-500 leading-relaxed mb-8 max-w-sm mx-auto'>
              Looks like you haven&apos;t added anything to your bag yet. Explore our latest
              products and find something you love.
            </p>
            <Link to='/' className='btn-primary px-8'>
              Start Shopping
              <ArrowRightIcon className='w-4 h-4' />
            </Link>
          </div>
        ) : (
          <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-up'>
            {/* Cart Items List */}
            <div className='lg:col-span-8 space-y-4'>
              {cart.map((c) => (
                <article
                  key={c.id}
                  className='rounded-2xl bg-white border border-ink-200/80 p-4 sm:p-6 shadow-subtle transition-all hover:border-ink-300'
                >
                  <div className='flex flex-col sm:flex-row gap-4 sm:gap-6'>
                    {/* Thumbnail */}
                    <Link
                      to={`/product/${c.id}`}
                      className='h-28 w-full sm:h-28 sm:w-28 rounded-xl bg-surface-muted p-3 flex items-center justify-center shrink-0 overflow-hidden'
                    >
                      <img
                        src={c.p_image}
                        alt={c.p_name}
                        className='w-full h-full object-contain mix-blend-multiply transition-transform duration-300 hover:scale-105'
                      />
                    </Link>

                    {/* Content */}
                    <div className='flex-1 flex flex-col justify-between min-w-0'>
                      <div className='flex items-start justify-between gap-4'>
                        <div className='min-w-0'>
                          <Link
                            to={`/product/${c.id}`}
                            className='font-display text-base sm:text-lg font-semibold text-ink-900 hover:text-brand-600 transition-colors line-clamp-2'
                          >
                            {c.p_name}
                          </Link>
                          <p className='text-sm text-ink-500 mt-1 tabular-nums'>
                            ₹{formatPrice(c.p_price)} each
                          </p>
                        </div>

                        <p className='font-display text-lg font-bold text-ink-900 tabular-nums whitespace-nowrap'>
                          ₹{formatPrice(c.p_price * c.quantity)}
                        </p>
                      </div>

                      <div className='mt-4 pt-3 border-t border-ink-100 flex items-center justify-between gap-4'>
                        {/* Quantity Stepper */}
                        <div className='inline-flex items-center rounded-full border border-ink-200 bg-surface-muted p-1'>
                          <button
                            type='button'
                            aria-label={`Decrease quantity of ${c.p_name}`}
                            onClick={() => decreaseCart(c.id)}
                            className='h-7 w-7 rounded-full inline-flex items-center justify-center text-ink-700 hover:bg-white hover:shadow-subtle transition-all'
                          >
                            <MinusIcon className='w-3.5 h-3.5' />
                          </button>
                          <span className='w-9 text-center text-sm font-bold text-ink-900 tabular-nums'>
                            {c.quantity}
                          </span>
                          <button
                            type='button'
                            aria-label={`Increase quantity of ${c.p_name}`}
                            onClick={() => increaseCart(c.id)}
                            className='h-7 w-7 rounded-full inline-flex items-center justify-center text-ink-700 hover:bg-white hover:shadow-subtle transition-all'
                          >
                            <PlusIcon className='w-3.5 h-3.5' />
                          </button>
                        </div>

                        {/* Remove Button */}
                        <button
                          type='button'
                          onClick={() => removeItem(c.id)}
                          className='inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-ink-500 hover:bg-rose-50 hover:text-rose-600 transition-colors'
                        >
                          <TrashIcon className='w-3.5 h-3.5' />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Sticky Order Summary */}
            <aside className='lg:col-span-4 lg:sticky lg:top-28'>
              <div className='rounded-3xl bg-white border border-ink-200/80 shadow-card p-6 sm:p-7'>
                <h2 className='font-display text-xl font-bold text-ink-900 mb-6'>
                  Order Summary
                </h2>

                <div className='space-y-3.5 text-sm'>
                  <div className='flex items-center justify-between text-ink-600'>
                    <span>
                      Subtotal ({totalQuantity} {totalQuantity === 1 ? 'item' : 'items'})
                    </span>
                    <span className='font-semibold text-ink-900 tabular-nums'>
                      ₹{formatPrice(totalSubtotal)}
                    </span>
                  </div>

                  <div className='flex items-center justify-between text-ink-600'>
                    <span>Shipping</span>
                    <span className='font-semibold text-emerald-600'>Free</span>
                  </div>

                  <div className='pt-4 border-t border-ink-200/80 flex items-baseline justify-between'>
                    <span className='font-display text-base font-bold text-ink-900'>Total</span>
                    <span className='font-display text-2xl font-extrabold text-ink-900 tabular-nums'>
                      ₹{formatPrice(totalSubtotal)}
                    </span>
                  </div>
                </div>

                {!isLoggedIn && (
                  <div className='mt-5 rounded-xl bg-amber-50 border border-amber-200/80 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-800'>
                    <LockIcon className='w-4 h-4 shrink-0 mt-0.5 text-amber-600' />
                    <p>
                      Please{' '}
                      <Link to='/login' className='font-bold underline hover:text-amber-950'>
                        sign in
                      </Link>{' '}
                      before proceeding to checkout.
                    </p>
                  </div>
                )}

                <div className='mt-6 flex flex-col gap-3'>
                  <Link
                    onClick={handleClick}
                    to='/checkout'
                    className='btn-brand w-full py-3.5 text-center'
                  >
                    Proceed to Checkout
                    <ArrowRightIcon className='w-4 h-4' />
                  </Link>
                  <Link to='/' className='btn-secondary w-full py-3 text-center'>
                    Continue Shopping
                  </Link>
                </div>

                <div className='mt-6 pt-5 border-t border-ink-100 flex items-center justify-center gap-2 text-xs text-ink-500'>
                  <ShieldCheckIcon className='w-4 h-4 text-emerald-600 shrink-0' />
                  <span>Secure checkout via Razorpay &amp; COD</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Cart
