import React, { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import ProductCard from './ProductCard'
import { ProductGridSkeleton } from './Skeletons'
import { CartContext } from '../Context/CartProvider'
import { useToast } from '../Context/ToastProvider'
import axiosInstance from '../../axiosInstance'
import {
  AlertCircleIcon,
  ChevronRightIcon,
  RefreshIcon,
  SearchIcon,
} from './Icons'

const P_by_C = () => {
  const { id } = useParams()
  const [product, setProduct] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [filterText, setFilterText] = useState('')
  const { cart, setCart } = useContext(CartContext)
  const { showToast } = useToast()

  const loadCategoryData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        axiosInstance.get(`products/?category=${id}`),
        axiosInstance.get('categories/').catch(() => ({ data: [] })),
      ])
      setProduct(Array.isArray(productsRes.data) ? productsRes.data : [])
      setCategories(Array.isArray(categoriesRes.data) ? categoriesRes.data : [])
    } catch (err) {
      console.log(err)
      setError('Unable to load products in this category right now.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    setFilterText('')
    setSortBy('featured')
    loadCategoryData()
  }, [loadCategoryData])

  const addToCart = (p) => {
    const existingCart = cart.find((c) => c.id === p.id)
    const updatedCart = existingCart
      ? cart.map((item) => (item.id === p.id ? { ...item, quantity: item.quantity + 1 } : item))
      : [...cart, { ...p, quantity: 1 }]
    setCart(updatedCart)
    localStorage.setItem('cart', JSON.stringify(updatedCart))
    showToast(`Added "${p.p_name}" to your bag`)
  }

  const activeCategory = categories.find((c) => String(c.id) === String(id))

  const displayedProducts = useMemo(() => {
    const filtered = filterText.trim()
      ? product.filter((p) => p.p_name.toLowerCase().includes(filterText.trim().toLowerCase()))
      : [...product]

    switch (sortBy) {
      case 'price-asc':
        return [...filtered].sort((a, b) => Number(a.p_price) - Number(b.p_price))
      case 'price-desc':
        return [...filtered].sort((a, b) => Number(b.p_price) - Number(a.p_price))
      case 'rating':
        return [...filtered].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
      default:
        return filtered
    }
  }, [product, filterText, sortBy])

  return (
    <div className='min-h-screen flex flex-col bg-white'>
      <Header />

      <main className='flex-1 container-page py-8 sm:py-10'>
        {/* Breadcrumb */}
        <nav aria-label='Breadcrumb' className='flex items-center gap-2 text-xs font-medium text-ink-500 mb-6'>
          <Link to='/' className='hover:text-ink-900 transition-colors'>
            Home
          </Link>
          <ChevronRightIcon className='w-3.5 h-3.5 text-ink-300' />
          <span className='text-ink-900'>
            {activeCategory ? activeCategory.c_name : 'Category'}
          </span>
        </nav>

        {/* Page Header */}
        <div className='flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-ink-200/80 mb-6'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
              Category
            </p>
            <h1 className='font-display text-3xl sm:text-4xl font-bold text-ink-900'>
              {activeCategory ? activeCategory.c_name : 'Category Products'}
            </h1>
            {!loading && (
              <p className='text-sm text-ink-500 mt-1.5'>
                {displayedProducts.length} {displayedProducts.length === 1 ? 'product' : 'products'} available
              </p>
            )}
          </div>

          <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-3'>
            {/* Filter within category */}
            <div className='relative flex items-center'>
              <SearchIcon className='w-4 h-4 text-ink-400 absolute left-3.5 pointer-events-none' />
              <input
                type='text'
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder='Filter in category...'
                className='w-full sm:w-56 rounded-full border border-ink-200 bg-surface-muted pl-10 pr-4 py-2 text-sm text-ink-900 placeholder:text-ink-400 focus:bg-white focus:border-ink-900 focus:outline-none transition-colors'
              />
            </div>

            {/* Sort control */}
            <select
              aria-label='Sort category products'
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className='w-full sm:w-auto rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-700 hover:border-ink-400 cursor-pointer focus:border-ink-900 focus:outline-none transition-colors'
            >
              <option value='featured'>Sort: Featured</option>
              <option value='price-asc'>Price: Low to High</option>
              <option value='price-desc'>Price: High to Low</option>
              <option value='rating'>Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Category Switcher Pills */}
        {categories.length > 0 && (
          <div className='flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8'>
            <Link
              to='/'
              className='shrink-0 rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 hover:border-ink-400 transition-colors'
            >
              All Products
            </Link>
            {categories.map((c) => {
              const isActive = String(c.id) === String(id)
              return (
                <Link
                  key={c.id}
                  to={`/category/${c.id}`}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-ink-900 text-white border border-ink-900'
                      : 'bg-surface-muted text-ink-700 border border-transparent hover:border-ink-300 hover:bg-white'
                  }`}
                >
                  {c.c_name}
                </Link>
              )
            })}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : error ? (
          <div className='rounded-3xl border border-rose-200 bg-rose-50/70 p-10 text-center max-w-xl mx-auto'>
            <div className='h-12 w-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4'>
              <AlertCircleIcon className='w-6 h-6' />
            </div>
            <h3 className='font-display text-lg font-bold text-ink-900 mb-2'>
              Unable to load category
            </h3>
            <p className='text-sm text-ink-600 mb-6'>{error}</p>
            <button type='button' onClick={loadCategoryData} className='btn-primary'>
              <RefreshIcon className='w-4 h-4' />
              Retry
            </button>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className='rounded-3xl border border-ink-200/80 bg-surface-muted p-12 text-center'>
            <h3 className='font-display text-lg font-bold text-ink-900 mb-2'>
              No products found
            </h3>
            <p className='text-sm text-ink-500 mb-6'>
              {filterText
                ? `No items match "${filterText}" in this category.`
                : 'There are currently no products listed in this category.'}
            </p>
            {filterText ? (
              <button
                type='button'
                onClick={() => setFilterText('')}
                className='btn-primary'
              >
                Clear Filter
              </button>
            ) : (
              <Link to='/' className='btn-primary'>
                Explore All Products
              </Link>
            )}
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6 animate-fade-in'>
            {displayedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onAddToCart={addToCart} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default P_by_C
