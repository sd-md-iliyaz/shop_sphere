import React, { useContext, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import ProductCard from './ProductCard'
import { ProductGridSkeleton } from './Skeletons'
import heroBanner from '../assets/hero-banner.jpg'
import promoEditorial from '../assets/promo-editorial.jpg'
import { CartContext } from '../Context/CartProvider'
import { useToast } from '../Context/ToastProvider'
import axiosInstance from '../../axiosInstance'
import {
  AlertCircleIcon,
  ArrowRightIcon,
  GridIcon,
  RefreshIcon,
  SearchIcon,
  ShieldCheckIcon,
  TruckIcon,
} from './Icons'

function Home() {
  const [product, setProduct] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewall, setViewall] = useState(false)
  const [sortBy, setSortBy] = useState('featured')
  const [searchparams, setSearchParams] = useSearchParams()
  const query = searchparams.get('search') || ''
  const { cart, setCart } = useContext(CartContext)
  const { showToast } = useToast()

  const addToCart = (p) => {
    const existingcart = cart.find((item) => item.id === p.id)
    const updatedCart = existingcart
      ? cart.map((item) => (item.id === p.id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...cart, { ...p, quantity: 1 }]
    setCart(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    showToast(`Added "${p.p_name}" to your bag`)
  }

  const fetchCatalog = async () => {
    setLoading(true)
    setError('')
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        axiosInstance.get('products/'),
        axiosInstance.get('categories/').catch(() => ({ data: [] })),
      ])
      setProduct(Array.isArray(productsRes.data) ? productsRes.data : [])
      setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : [])
    } catch (err) {
      console.log(err)
      setError('Unable to load products right now. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCatalog()
  }, [])

  const filteredProducts = useMemo(() => {
    const base = query
      ? product.filter((p) => p.p_name.toLowerCase().includes(query.toLowerCase()))
      : [...product]

    switch (sortBy) {
      case 'price-asc':
        return [...base].sort((a, b) => Number(a.p_price) - Number(b.p_price))
      case 'price-desc':
        return [...base].sort((a, b) => Number(b.p_price) - Number(a.p_price))
      case 'rating':
        return [...base].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
      default:
        return base
    }
  }, [product, query, sortBy])

  const displayedProducts = viewall || query ? filteredProducts : filteredProducts.slice(0, 8)

  const topRatedProducts = useMemo(() => {
    return [...product]
      .filter((p) => Number(p.rating) > 0)
      .sort((a, b) => Number(b.rating) - Number(a.rating))
      .slice(0, 4)
  }, [product])

  return (
    <div className='min-h-screen flex flex-col bg-white'>
      <Header />

      <main className='flex-1'>
        {/* Editorial Hero Section */}
        {!query && (
          <section className='container-page pt-5 sm:pt-7 pb-4'>
            <div className='relative overflow-hidden rounded-[28px] bg-ink-900 min-h-[420px] sm:min-h-[490px] lg:min-h-[540px] flex items-center shadow-card'>
              <img
                src={heroBanner}
                alt='ShopSphere curated modern essentials'
                className='absolute inset-0 w-full h-full object-cover object-center sm:object-right'
              />
              {/* Subtle left scrim for razor-sharp typography legibility */}
              <div className='absolute inset-0 bg-gradient-to-r from-ink-950/92 via-ink-950/70 to-ink-950/15 sm:from-ink-950/88 sm:via-ink-950/50 sm:to-transparent' />

              <div className='relative z-10 max-w-2xl px-7 sm:px-12 lg:px-16 py-14 sm:py-16 animate-fade-up'>
                <span className='inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white/90 mb-6'>
                  <span className='h-1.5 w-1.5 rounded-full bg-brand-500' />
                  Curated Collection
                </span>

                <h1 className='font-display text-4xl sm:text-5xl lg:text-[60px] font-extrabold text-white leading-[1.06] tracking-tight'>
                  Everyday essentials,{' '}
                  <span className='text-brand-500'>elevated.</span>
                </h1>

                <p className='mt-5 text-base sm:text-lg text-ink-200 leading-relaxed max-w-lg'>
                  Discover thoughtfully selected products across categories — crafted for quality,
                  priced with clarity, and delivered with care.
                </p>

                <div className='mt-8 flex flex-wrap items-center gap-3.5'>
                  <a
                    href='#products'
                    className='inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-brand-500 active:scale-[0.98] shadow-lg shadow-brand-600/25'
                  >
                    Shop Collection
                    <ArrowRightIcon className='w-4 h-4' />
                  </a>
                  {categories.length > 0 && (
                    <a
                      href='#categories'
                      className='inline-flex items-center justify-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/20 active:scale-[0.98]'
                    >
                      Explore Categories
                    </a>
                  )}
                </div>

                <div className='mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-ink-300 font-medium'>
                  <span className='inline-flex items-center gap-1.5'>
                    <ShieldCheckIcon className='w-4 h-4 text-emerald-400' />
                    Secure Razorpay &amp; COD
                  </span>
                  <span className='inline-flex items-center gap-1.5'>
                    <TruckIcon className='w-4 h-4 text-brand-400' />
                    Free Shipping
                  </span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Shop by Category */}
        {!query && categories.length > 0 && (
          <section id='categories' className='container-page pt-12 sm:pt-16'>
            <div className='flex items-end justify-between gap-4 mb-6'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
                  Browse
                </p>
                <h2 className='font-display text-2xl sm:text-3xl font-bold text-ink-900'>
                  Shop by Category
                </h2>
              </div>
              <a
                href='#products'
                className='hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors'
              >
                View all products
                <ArrowRightIcon className='w-4 h-4' />
              </a>
            </div>

            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4'>
              {categories.map((c) => {
                const catPreview = product.find((p) => String(p.category) === String(c.id))
                return (
                  <Link
                    key={c.id}
                    to={`/category/${c.id}`}
                    className='group relative flex items-center justify-between gap-3 rounded-2xl border border-ink-200/80 bg-surface-muted p-4 transition-all duration-200 hover:bg-white hover:border-ink-900/30 hover:shadow-card'
                  >
                    <div className='flex items-center gap-3 min-w-0'>
                      <div className='h-11 w-11 rounded-xl bg-white border border-ink-200/70 flex items-center justify-center shrink-0 overflow-hidden p-1.5'>
                        {catPreview?.p_image ? (
                          <img
                            src={catPreview.p_image}
                            alt={c.c_name}
                            className='w-full h-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110'
                          />
                        ) : (
                          <GridIcon className='w-5 h-5 text-ink-500' />
                        )}
                      </div>
                      <span className='font-display text-sm font-semibold text-ink-900 truncate'>
                        {c.c_name}
                      </span>
                    </div>
                    <ArrowRightIcon className='w-4 h-4 text-ink-400 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand-600' />
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* Featured / Search Products Section */}
        <section id='products' className='container-page pt-14 sm:pt-20 scroll-mt-24'>
          <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8'>
            <div>
              {query ? (
                <>
                  <div className='inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
                    <SearchIcon className='w-3.5 h-3.5' />
                    Search Results
                  </div>
                  <h1 className='font-display text-2xl sm:text-3xl font-bold text-ink-900'>
                    Results for &ldquo;{query}&rdquo;
                  </h1>
                  <p className='text-sm text-ink-500 mt-1'>
                    {filteredProducts.length}{' '}
                    {filteredProducts.length === 1 ? 'product' : 'products'} found
                  </p>
                </>
              ) : (
                <>
                  <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
                    Featured
                  </p>
                  <h2 className='font-display text-2xl sm:text-3xl font-bold text-ink-900'>
                    Featured Products
                  </h2>
                  {!loading && product.length > 0 && (
                    <p className='text-sm text-ink-500 mt-1'>
                      Showing {displayedProducts.length} of {filteredProducts.length} items
                    </p>
                  )}
                </>
              )}
            </div>

            <div className='flex flex-wrap items-center gap-3'>
              {query && (
                <button
                  type='button'
                  onClick={() => setSearchParams({})}
                  className='rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 hover:bg-surface-muted transition-colors'
                >
                  Clear search
                </button>
              )}

              {/* Sort control */}
              <select
                aria-label='Sort products'
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className='rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:border-ink-400 cursor-pointer focus:border-ink-900 focus:outline-none transition-colors'
              >
                <option value='featured'>Sort: Featured</option>
                <option value='price-asc'>Price: Low to High</option>
                <option value='price-desc'>Price: High to Low</option>
                <option value='rating'>Highest Rated</option>
              </select>

              {!query && filteredProducts.length > 8 && (
                <button
                  type='button'
                  onClick={() => setViewall((prev) => !prev)}
                  className='rounded-full bg-ink-900 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 transition-colors'
                >
                  {viewall ? 'Show less' : `View all (${filteredProducts.length})`}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <div className='rounded-3xl border border-rose-200 bg-rose-50/70 p-10 text-center max-w-xl mx-auto'>
              <div className='h-12 w-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4'>
                <AlertCircleIcon className='w-6 h-6' />
              </div>
              <h3 className='font-display text-lg font-bold text-ink-900 mb-2'>
                Could not load products
              </h3>
              <p className='text-sm text-ink-600 mb-6'>{error}</p>
              <button type='button' onClick={fetchCatalog} className='btn-primary'>
                <RefreshIcon className='w-4 h-4' />
                Try Again
              </button>
            </div>
          ) : displayedProducts.length === 0 ? (
            <div className='rounded-3xl border border-ink-200/80 bg-surface-muted p-12 text-center'>
              <div className='h-12 w-12 rounded-2xl bg-white border border-ink-200 text-ink-400 flex items-center justify-center mx-auto mb-4'>
                <SearchIcon className='w-6 h-6' />
              </div>
              <h3 className='font-display text-lg font-bold text-ink-900 mb-1.5'>
                No products found
              </h3>
              <p className='text-sm text-ink-500 max-w-md mx-auto mb-6'>
                {query
                  ? `We couldn't find any products matching "${query}". Try a different keyword or browse our full collection.`
                  : 'There are currently no products available in the store.'}
              </p>
              {query && (
                <button
                  type='button'
                  onClick={() => setSearchParams({})}
                  className='btn-primary'
                >
                  Browse All Products
                </button>
              )}
            </div>
          ) : (
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6'>
              {displayedProducts.map((p) => (
                <ProductCard key={p.id} product={p} onAddToCart={addToCart} />
              ))}
            </div>
          )}

          {/* Bottom View All Toggle */}
          {!query && !loading && !error && filteredProducts.length > 8 && !viewall && (
            <div className='mt-10 text-center'>
              <button
                type='button'
                onClick={() => setViewall(true)}
                className='btn-secondary px-8'
              >
                Explore All {filteredProducts.length} Products
                <ArrowRightIcon className='w-4 h-4' />
              </button>
            </div>
          )}
        </section>

        {/* Editorial Promotional Banner */}
        {!query && (
          <section className='container-page pt-16 sm:pt-24'>
            <div className='relative overflow-hidden rounded-[28px] bg-surface-muted border border-ink-200/70 min-h-[280px] sm:min-h-[340px] flex items-center'>
              <img
                src={promoEditorial}
                alt='Thoughtfully curated everyday objects'
                className='absolute inset-0 w-full h-full object-cover object-right'
              />
              <div className='absolute inset-0 bg-gradient-to-r from-[#F5F4F0]/96 via-[#F5F4F0]/80 to-transparent sm:from-[#F5F4F0]/92 sm:via-[#F5F4F0]/55 sm:to-transparent' />

              <div className='relative z-10 max-w-lg px-7 sm:px-12 lg:px-16 py-12'>
                <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-3'>
                  Why ShopSphere
                </p>
                <h2 className='font-display text-2xl sm:text-4xl font-bold text-ink-900 leading-tight'>
                  Simple, reliable shopping from discovery to doorstep.
                </h2>
                <p className='mt-3 text-sm sm:text-base text-ink-600 leading-relaxed'>
                  Track your orders anytime, update your profile effortlessly, and check out with
                  Razorpay or Cash on Delivery.
                </p>
                <div className='mt-7 flex flex-wrap gap-3'>
                  <a href='#products' className='btn-primary'>
                    Start Shopping
                    <ArrowRightIcon className='w-4 h-4' />
                  </a>
                  <Link to='/register' className='btn-secondary'>
                    Create Account
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Top Rated / Trending Section (derived strictly from live API data) */}
        {!query && !loading && !error && topRatedProducts.length >= 2 && (
          <section className='container-page pt-16 sm:pt-24'>
            <div className='flex items-end justify-between gap-4 mb-8'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
                  Customer Favorites
                </p>
                <h2 className='font-display text-2xl sm:text-3xl font-bold text-ink-900'>
                  Top Rated Picks
                </h2>
              </div>
              <button
                type='button'
                onClick={() => {
                  setSortBy('rating')
                  setViewall(true)
                  document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className='inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors whitespace-nowrap'
              >
                See all rated
                <ArrowRightIcon className='w-4 h-4' />
              </button>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6'>
              {topRatedProducts.map((p) => (
                <ProductCard
                  key={`top-${p.id}`}
                  product={p}
                  onAddToCart={addToCart}
                  badge='Top Rated'
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default Home
