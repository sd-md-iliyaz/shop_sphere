import React, { useContext, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import StarRating from './StarRating'
import ProductCard, { formatPrice } from './ProductCard'
import { ProductDetailSkeleton } from './Skeletons'
import { CartContext } from '../Context/CartProvider'
import { useToast } from '../Context/ToastProvider'
import axiosInstance from '../../axiosInstance'
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  BagIcon,
  CheckIcon,
  ChevronRightIcon,
  MinusIcon,
  PlusIcon,
  RotateCcwIcon,
  ShieldCheckIcon,
  TruckIcon,
} from './Icons'

const Product = () => {
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [justAdded, setJustAdded] = useState(false)
  const { id } = useParams()
  const { cart, setCart } = useContext(CartContext)
  const { showToast } = useToast()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    const getProduct = async () => {
      setLoading(true)
      setError('')
      setRelated([])
      try {
        const response = await axiosInstance.get(`products/${id}/`)
        const data = response.data
        setProduct(data)

        if (data?.category) {
          try {
            const relRes = await axiosInstance.get(`products/?category=${data.category}`)
            if (Array.isArray(relRes.data)) {
              setRelated(relRes.data.filter((item) => String(item.id) !== String(id)).slice(0, 4))
            }
          } catch {
            // Optional related products lookup
          }
        }
      } catch (err) {
        console.log(err)
        setError('We could not find or load this product right now.')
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
    showToast(`Added "${item.p_name}" to your bag`)
    if (item.id === product?.id) {
      setJustAdded(true)
      window.setTimeout(() => setJustAdded(false), 1400)
    }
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
  const inStock = product ? Number(product.stock) > 0 : false
  const lowStock = product ? Number(product.stock) > 0 && Number(product.stock) <= 5 : false

  return (
    <div className='min-h-screen flex flex-col bg-white'>
      <Header />

      <main className='flex-1 container-page py-8 sm:py-12'>
        {/* Breadcrumb */}
        <nav aria-label='Breadcrumb' className='flex items-center gap-2 text-xs font-medium text-ink-500 mb-8'>
          <Link to='/' className='hover:text-ink-900 transition-colors'>
            Home
          </Link>
          <ChevronRightIcon className='w-3.5 h-3.5 text-ink-300' />
          {product?.category ? (
            <>
              <Link
                to={`/category/${product.category}`}
                className='hover:text-ink-900 transition-colors'
              >
                Category
              </Link>
              <ChevronRightIcon className='w-3.5 h-3.5 text-ink-300' />
            </>
          ) : null}
          <span className='text-ink-900 truncate max-w-[240px]'>
            {product?.p_name || 'Product Details'}
          </span>
        </nav>

        {loading ? (
          <ProductDetailSkeleton />
        ) : error || !product ? (
          <div className='rounded-3xl border border-rose-200 bg-rose-50/70 p-12 text-center max-w-lg mx-auto'>
            <div className='h-12 w-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4'>
              <AlertCircleIcon className='w-6 h-6' />
            </div>
            <h1 className='font-display text-xl font-bold text-ink-900 mb-2'>
              Product unavailable
            </h1>
            <p className='text-sm text-ink-600 mb-6'>{error}</p>
            <Link to='/' className='btn-primary'>
              <ArrowLeftIcon className='w-4 h-4' />
              Back to Store
            </Link>
          </div>
        ) : (
          <>
            <div className='grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start animate-fade-up'>
              {/* Product Image Showcase */}
              <div className='lg:col-span-6'>
                <div className='relative aspect-square w-full rounded-[28px] bg-surface-muted border border-ink-200/70 p-8 sm:p-14 flex items-center justify-center overflow-hidden group'>
                  <img
                    src={product.p_image}
                    alt={product.p_name}
                    className='w-full h-full object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-105'
                  />
                </div>
              </div>

              {/* Product Information */}
              <div className='lg:col-span-6 lg:sticky lg:top-28 flex flex-col'>
                {/* Availability badge */}
                <div className='mb-4 flex flex-wrap items-center gap-2.5'>
                  {inStock ? (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        lowStock
                          ? 'bg-amber-50 text-amber-700 border border-amber-200/80'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          lowStock ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                      />
                      {lowStock ? `Low Stock · Only ${product.stock} left` : `In Stock · ${product.stock} available`}
                    </span>
                  ) : (
                    <span className='inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 px-3 py-1 text-xs font-semibold'>
                      <span className='h-1.5 w-1.5 rounded-full bg-rose-500' />
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Title */}
                <h1 className='font-display text-3xl sm:text-4xl font-bold text-ink-900 leading-[1.15] tracking-tight'>
                  {product.p_name}
                </h1>

                {/* Rating */}
                {product.rating !== undefined && product.rating !== null && Number(product.rating) > 0 && (
                  <div className='mt-3.5 flex items-center gap-2'>
                    <StarRating rating={product.rating} size='md' />
                    <span className='text-xs text-ink-400'>Customer rating</span>
                  </div>
                )}

                {/* Price */}
                <div className='mt-6 pb-6 border-b border-ink-200/80'>
                  <p className='font-display text-3xl sm:text-4xl font-extrabold text-ink-900 tabular-nums tracking-tight'>
                    ₹{formatPrice(product.p_price)}
                  </p>
                  <p className='text-xs text-ink-500 mt-1.5'>Inclusive of all taxes · Free shipping</p>
                </div>

                {/* Description */}
                {product.description && (
                  <div className='py-6 border-b border-ink-200/80'>
                    <h2 className='text-xs font-semibold uppercase tracking-wider text-ink-500 mb-2.5'>
                      Description
                    </h2>
                    <p className='text-sm sm:text-[15px] text-ink-600 leading-relaxed whitespace-pre-line'>
                      {product.description}
                    </p>
                  </div>
                )}

                {/* Controls */}
                <div className='pt-6 space-y-4'>
                  {cartItem && (
                    <div className='flex items-center justify-between sm:justify-start gap-4'>
                      <span className='text-sm font-semibold text-ink-700'>Quantity in bag</span>
                      <div className='inline-flex items-center rounded-full border border-ink-200 bg-surface-muted p-1'>
                        <button
                          type='button'
                          aria-label='Decrease quantity'
                          onClick={() => decreaseCart(product.id)}
                          className='h-8 w-8 rounded-full inline-flex items-center justify-center text-ink-700 hover:bg-white hover:shadow-subtle transition-all'
                        >
                          <MinusIcon className='w-3.5 h-3.5' />
                        </button>
                        <span className='w-10 text-center text-sm font-bold text-ink-900 tabular-nums'>
                          {cartItem.quantity}
                        </span>
                        <button
                          type='button'
                          aria-label='Increase quantity'
                          onClick={() => increaseCart(product.id)}
                          className='h-8 w-8 rounded-full inline-flex items-center justify-center text-ink-700 hover:bg-white hover:shadow-subtle transition-all'
                        >
                          <PlusIcon className='w-3.5 h-3.5' />
                        </button>
                      </div>
                    </div>
                  )}

                  <div className='flex flex-col sm:flex-row gap-3'>
                    <button
                      type='button'
                      disabled={!inStock}
                      onClick={() => addToCart(product)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-8 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
                        justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-ink-900 text-white hover:bg-brand-600'
                      }`}
                    >
                      {!inStock ? (
                        'Out of Stock'
                      ) : justAdded ? (
                        <>
                          <CheckIcon className='w-4 h-4' />
                          Added to Bag
                        </>
                      ) : (
                        <>
                          <BagIcon className='w-4 h-4' />
                          Add to Cart
                        </>
                      )}
                    </button>

                    {cartItem && (
                      <Link to='/cart' className='btn-secondary py-3.5 px-7'>
                        View Bag ({cartItem.quantity})
                      </Link>
                    )}
                  </div>
                </div>

                {/* Service Assurance Box */}
                <div className='mt-8 rounded-2xl bg-surface-muted border border-ink-200/70 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4'>
                  <div className='flex items-start gap-2.5'>
                    <TruckIcon className='w-4 h-4 text-ink-700 shrink-0 mt-0.5' />
                    <div>
                      <p className='text-xs font-semibold text-ink-900'>Free Shipping</p>
                      <p className='text-[11px] text-ink-500'>No hidden delivery fees</p>
                    </div>
                  </div>
                  <div className='flex items-start gap-2.5'>
                    <ShieldCheckIcon className='w-4 h-4 text-ink-700 shrink-0 mt-0.5' />
                    <div>
                      <p className='text-xs font-semibold text-ink-900'>Secure Checkout</p>
                      <p className='text-[11px] text-ink-500'>Razorpay &amp; COD</p>
                    </div>
                  </div>
                  <div className='flex items-start gap-2.5'>
                    <RotateCcwIcon className='w-4 h-4 text-ink-700 shrink-0 mt-0.5' />
                    <div>
                      <p className='text-xs font-semibold text-ink-900'>Easy Returns</p>
                      <p className='text-[11px] text-ink-500'>Worry-free shopping</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Related Products */}
            {related.length > 0 && (
              <section className='mt-20 pt-14 border-t border-ink-200/80'>
                <div className='flex items-end justify-between gap-4 mb-8'>
                  <div>
                    <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
                      More like this
                    </p>
                    <h2 className='font-display text-2xl sm:text-3xl font-bold text-ink-900'>
                      Related Products
                    </h2>
                  </div>
                  {product.category && (
                    <Link
                      to={`/category/${product.category}`}
                      className='text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors'
                    >
                      View category →
                    </Link>
                  )}
                </div>
                <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6'>
                  {related.map((item) => (
                    <ProductCard key={item.id} product={item} onAddToCart={addToCart} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Product
