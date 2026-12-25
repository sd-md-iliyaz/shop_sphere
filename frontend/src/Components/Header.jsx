import React, { useContext, useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../Context/Authprovider'
import { CartContext } from '../Context/CartProvider'
import profile from '../assets/profile.png'
import axiosInstance from '../../axiosInstance'

const Header = () => {
  const { isLoggedIn, setIsLoggedIn } = useContext(AuthContext)
  const { cart } = useContext(CartContext)
  const [category, setCategory] = useState([])
  const [search, setSearch] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0)

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setIsLoggedIn(false)
    navigate('/')
  }

  useEffect(() => {
    const getCategory = async () => {
      try {
        const response = await axiosInstance.get('categories/')
        setCategory(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        console.log(error)
      }
    }
    getCategory()
  }, [])

  const currentCategoryId = location.pathname.startsWith('/category/')
    ? location.pathname.split('/')[2]
    : 'all'

  const getCategory = (id) => {
    if (id === 'all') {
      navigate('/')
    } else {
      navigate(`/category/${id}`)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const trimmed = search.trim()
    navigate(trimmed ? `/?search=${encodeURIComponent(trimmed)}` : '/')
  }

  return (
    <header className='sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm shadow-sm'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 md:gap-4'>
        {/* Brand */}
        <Link className='text-2xl sm:text-3xl font-bold whitespace-nowrap tracking-tight' to='/'>
          Shop<span className='text-orange-600'>Sphere</span>
        </Link>

        {/* Nav links */}
        <nav className='hidden sm:flex items-center gap-5 text-sm font-medium'>
          <NavLink
            to='/'
            end
            className={({ isActive }) =>
              isActive ? 'text-orange-600 font-semibold' : 'text-slate-700 hover:text-orange-600 transition-colors'
            }
          >
            Home
          </NavLink>
          <a
            className='text-slate-700 hover:text-orange-600 transition-colors'
            href='/#products'
          >
            Products
          </a>
        </nav>

        {/* Right Actions (stays on top row on mobile) */}
        <div className='flex items-center gap-3 sm:gap-4 text-sm md:order-last'>
          {isLoggedIn ? (
            <>
              <button
                type='button'
                onClick={handleLogout}
                className='text-slate-700 hover:text-orange-600 font-medium transition-colors'
              >
                Logout
              </button>
              <NavLink
                to='/profile'
                title='My Profile'
                className={({ isActive }) =>
                  `p-1 rounded-full transition-colors ${isActive ? 'ring-2 ring-orange-500' : 'hover:bg-slate-100'}`
                }
              >
                <img src={profile} className='h-6 w-6 sm:h-7 sm:w-7' alt='Profile' />
              </NavLink>
            </>
          ) : (
            <div className='whitespace-nowrap text-slate-700'>
              <Link to='/login' className='hover:text-orange-600 font-medium transition-colors'>
                Sign in
              </Link>
              <span className='mx-1.5 text-slate-300'>|</span>
              <Link to='/register' className='hover:text-orange-600 font-medium transition-colors'>
                Register
              </Link>
            </div>
          )}

          <Link
            to='/cart'
            aria-label={`Cart with ${cartCount} items`}
            className='relative inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-slate-100 transition-colors text-xl whitespace-nowrap'
          >
            <span>🛒</span>
            {cartCount > 0 && (
              <span className='inline-flex items-center justify-center min-w-[20px] h-5 rounded-full bg-orange-600 text-white text-xs font-bold px-1.5'>
                {cartCount}
              </span>
            )}
          </Link>
        </div>

        {/* Category + Search (wraps cleanly into row 2 on mobile) */}
        <div className='w-full md:w-auto md:flex-1 flex items-center justify-center gap-2 sm:gap-3'>
          <select
            aria-label='Select category'
            className='py-2 px-2.5 sm:px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 max-w-[140px] sm:max-w-none shrink-0'
            value={currentCategoryId}
            onChange={(e) => getCategory(e.target.value)}
          >
            <option value='all'>All Categories</option>
            {category.map((c) => (
              <option value={c.id} key={c.id}>
                {c.c_name}
              </option>
            ))}
          </select>

          <form
            onSubmit={handleSearch}
            className='flex flex-1 md:flex-initial md:w-72 lg:w-80 items-center bg-slate-100 border border-slate-200 px-3 rounded-lg h-10 focus-within:bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-500/20 transition-all'
          >
            <span className='mr-2 text-slate-500 text-sm'>🔍</span>
            <input
              type='text'
              name='search'
              placeholder='Search products...'
              className='bg-transparent py-1 w-full outline-none text-sm text-slate-800 placeholder:text-slate-400'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>
        </div>
      </div>
    </header>
  )
}

export default Header
