import React, { useContext, useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../Context/Authprovider'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'
import BrandLogo from './BrandLogo'
import {
  BagIcon,
  LogoutIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
  XIcon,
} from './Icons'

const Header = () => {
  const { isLoggedIn, setIsLoggedIn } = useContext(AuthContext)
  const { cart } = useContext(CartContext)
  const [category, setCategory] = useState([])
  const [search, setSearch] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setIsLoggedIn(false)
    setMobileMenuOpen(false)
    navigate('/')
  }

  useEffect(() => {
    const getCategory = async () => {
      try {
        const response = await axiosInstance.get('categories/')
        setCategory(response.data)
      } catch (error) {
        console.log(error)
      }
    }
    getCategory()
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setSearch(params.get('search') || '')
    setMobileMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const currentCategoryId = location.pathname.startsWith('/category/')
    ? location.pathname.split('/')[2]
    : 'all'

  const getCategory = (id) => {
    setMobileMenuOpen(false)
    if (id === 'all') {
      navigate('/')
    } else {
      navigate(`/category/${id}`)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    setMobileMenuOpen(false)
    const trimmed = search.trim()
    navigate(trimmed ? `/?search=${encodeURIComponent(trimmed)}` : '/')
  }

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'text-brand-600' : 'text-ink-600 hover:text-ink-900'
    }`

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-lg shadow-nav border-b border-ink-200/80'
          : 'bg-white/95 backdrop-blur-md border-b border-ink-200/70'
      }`}
    >
      {/* Subtle announcement bar */}
      <div className='bg-ink-900 text-white text-[11px] sm:text-xs font-medium tracking-wide'>
        <div className='container-page py-2 flex items-center justify-center gap-2 text-center'>
          <span className='hidden sm:inline-block h-1.5 w-1.5 rounded-full bg-brand-500 shrink-0' />
          <span className='text-ink-200'>
            Free shipping on orders &bull; Secure checkout via Razorpay &amp; Cash on Delivery
          </span>
        </div>
      </div>

      {/* Main header bar */}
      <div className='container-page h-16 sm:h-[70px] flex items-center justify-between gap-4'>
        {/* Left: Logo + Nav */}
        <div className='flex items-center gap-6 lg:gap-8 shrink-0'>
          <Link to='/' className='focus:outline-none rounded-lg'>
            <BrandLogo />
          </Link>

          <nav className='hidden lg:flex items-center gap-6' aria-label='Main navigation'>
            <NavLink to='/' end className={navLinkClass}>
              Home
            </NavLink>
            <a
              href='/#products'
              className='text-sm font-medium text-ink-600 hover:text-ink-900 transition-colors whitespace-nowrap'
            >
              Shop
            </a>

            {/* Category selector */}
            <select
              aria-label='Filter by category'
              value={currentCategoryId}
              onChange={(e) => getCategory(e.target.value)}
              className='bg-transparent px-1 py-1 text-sm font-medium text-ink-600 hover:text-ink-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-600/20 rounded-md transition-colors'
            >
              <option value='all'>All Categories</option>
              {category.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.c_name}
                </option>
              ))}
            </select>
          </nav>
        </div>

        {/* Center: Search bar (desktop/tablet) */}
        <form
          onSubmit={handleSearch}
          className='hidden md:flex flex-1 max-w-md items-center relative'
          role='search'
        >
          <SearchIcon className='w-4 h-4 text-ink-400 absolute left-3.5 pointer-events-none' />
          <input
            type='text'
            name='search'
            placeholder='Search products...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-full rounded-full bg-surface-muted border border-ink-200/80 pl-10 pr-9 py-2 text-sm text-ink-900 placeholder:text-ink-400 transition-all duration-150 hover:border-ink-300 focus:bg-white focus:border-ink-900 focus:ring-2 focus:ring-ink-900/10 focus:ring-offset-0'
          />
          {search && (
            <button
              type='button'
              onClick={() => {
                setSearch('')
                if (location.search.includes('search=')) navigate('/')
              }}
              aria-label='Clear search'
              className='absolute right-3 text-ink-400 hover:text-ink-700 transition-colors p-0.5'
            >
              <XIcon className='w-3.5 h-3.5' />
            </button>
          )}
        </form>

        {/* Right: Account + Cart + Mobile menu button */}
        <div className='flex items-center gap-2 sm:gap-3 shrink-0'>
          {isLoggedIn ? (
            <div className='hidden sm:flex items-center gap-1.5'>
              <NavLink
                to='/profile'
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-ink-900 text-white'
                      : 'text-ink-700 hover:bg-surface-muted hover:text-ink-900'
                  }`
                }
              >
                <UserIcon className='w-4 h-4' />
                <span className='hidden xl:inline'>Account</span>
              </NavLink>
              <button
                type='button'
                onClick={handleLogout}
                title='Logout'
                aria-label='Logout'
                className='inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink-500 hover:bg-rose-50 hover:text-rose-600 transition-colors'
              >
                <LogoutIcon className='w-4 h-4' />
                <span className='hidden xl:inline'>Logout</span>
              </button>
            </div>
          ) : (
            <div className='hidden sm:flex items-center gap-2'>
              <Link
                to='/login'
                className='rounded-full px-3.5 py-2 text-sm font-medium text-ink-700 hover:text-ink-900 hover:bg-surface-muted transition-colors whitespace-nowrap'
              >
                Sign in
              </Link>
              <Link
                to='/register'
                className='rounded-full bg-ink-900 px-4 py-2 text-sm font-semibold text-white hover:bg-ink-800 transition-colors whitespace-nowrap'
              >
                Register
              </Link>
            </div>
          )}

          {/* Cart button */}
          <Link
            to='/cart'
            aria-label={`Shopping bag with ${cartCount} items`}
            className='relative inline-flex items-center justify-center h-10 w-10 rounded-full border border-ink-200/80 bg-white text-ink-900 hover:border-ink-400 hover:bg-surface-muted transition-all duration-150'
          >
            <BagIcon className='w-[18px] h-[18px]' />
            {cartCount > 0 && (
              <span className='absolute -top-1 -right-1 min-w-[20px] h-5 px-1 inline-flex items-center justify-center rounded-full bg-brand-600 text-white text-[11px] font-bold tabular-nums ring-2 ring-white'>
                {cartCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type='button'
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label='Toggle navigation menu'
            aria-expanded={mobileMenuOpen}
            className='lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-full border border-ink-200/80 bg-white text-ink-900 hover:bg-surface-muted transition-colors'
          >
            {mobileMenuOpen ? <XIcon className='w-5 h-5' /> : <MenuIcon className='w-5 h-5' />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className='lg:hidden border-t border-ink-200/80 bg-white animate-fade-in'>
          <div className='container-page py-5 space-y-5'>
            {/* Mobile search */}
            <form onSubmit={handleSearch} className='md:hidden relative flex items-center' role='search'>
              <SearchIcon className='w-4 h-4 text-ink-400 absolute left-3.5 pointer-events-none' />
              <input
                type='text'
                name='search'
                placeholder='Search products...'
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className='w-full rounded-full bg-surface-muted border border-ink-200 pl-10 pr-4 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 focus:bg-white focus:border-ink-900 focus:ring-0'
              />
            </form>

            {/* Primary links */}
            <div className='flex flex-col space-y-1'>
              <Link
                to='/'
                onClick={() => setMobileMenuOpen(false)}
                className='px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-900 hover:bg-surface-muted transition-colors'
              >
                Home
              </Link>
              <a
                href='/#products'
                onClick={() => setMobileMenuOpen(false)}
                className='px-3 py-2.5 rounded-xl text-sm font-semibold text-ink-900 hover:bg-surface-muted transition-colors'
              >
                All Products
              </a>
            </div>

            {/* Categories pills */}
            {category.length > 0 && (
              <div>
                <p className='px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-400 mb-2.5'>
                  Categories
                </p>
                <div className='flex flex-wrap gap-2 px-1'>
                  <button
                    type='button'
                    onClick={() => getCategory('all')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      currentCategoryId === 'all'
                        ? 'bg-ink-900 text-white'
                        : 'bg-surface-muted text-ink-700 hover:bg-ink-200'
                    }`}
                  >
                    All
                  </button>
                  {category.map((c) => (
                    <button
                      type='button'
                      key={c.id}
                      onClick={() => getCategory(c.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        String(currentCategoryId) === String(c.id)
                          ? 'bg-ink-900 text-white'
                          : 'bg-surface-muted text-ink-700 hover:bg-ink-200'
                      }`}
                    >
                      {c.c_name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Mobile Auth actions */}
            <div className='pt-4 border-t border-ink-200/70 flex flex-col sm:flex-row gap-2.5'>
              {isLoggedIn ? (
                <>
                  <Link
                    to='/profile'
                    onClick={() => setMobileMenuOpen(false)}
                    className='btn-secondary w-full justify-center'
                  >
                    <UserIcon className='w-4 h-4' />
                    My Account
                  </Link>
                  <button
                    type='button'
                    onClick={handleLogout}
                    className='inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-6 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-100 transition-colors w-full'
                  >
                    <LogoutIcon className='w-4 h-4' />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to='/login'
                    onClick={() => setMobileMenuOpen(false)}
                    className='btn-secondary w-full justify-center'
                  >
                    Sign in
                  </Link>
                  <Link
                    to='/register'
                    onClick={() => setMobileMenuOpen(false)}
                    className='btn-primary w-full justify-center'
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export default Header
