import React, { useContext, useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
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
        setCategory(response.data)
      } catch (error) {
        console.log(error)
      }
    }
    getCategory()
  }, [])

  const getCategory = (id) => {
    if (id === 'all') {
      navigate('/')
    } else {
      navigate(`/category/${id}`)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/?search=${encodeURIComponent(search.trim())}`)
  }

  return (
    <header className='border-b border-slate-300 bg-white'>
      <div className='flex flex-wrap items-center justify-between gap-4 px-6 py-3'>
        <Link className='text-3xl font-bold whitespace-nowrap' to='/'>
          Shop<span className='text-orange-600'>Sphere</span>
        </Link>

        <nav className='flex items-center gap-4 text-sm font-medium'>
          <Link to='/' className='text-black hover:text-orange-500'>Home</Link>
          <a className='text-black hover:text-orange-500' href='/#products'>Products</a>
        </nav>

        <select
          className='py-2 px-3 rounded border border-slate-300 bg-white text-sm'
          defaultValue='all'
          onChange={(e) => getCategory(e.target.value)}
        >
          <option value='all'>All Categories</option>
          {category.map((c) => (
            <option value={c.id} key={c.id}>{c.c_name}</option>
          ))}
        </select>

        <form onSubmit={handleSearch} className='flex items-center bg-slate-200 px-3 rounded h-10'>
          <span className='mr-2'>🔍</span>
          <input
            type='text'
            name='search'
            placeholder='Search products...'
            className='bg-transparent py-1 w-44 sm:w-56 outline-none text-sm'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        <div className='flex items-center gap-4 text-sm'>
          {isLoggedIn ? (
            <>
              <button type='button' onClick={handleLogout} className='hover:text-orange-500'>
                Logout
              </button>
              <NavLink to='/profile' className={({ isActive }) => isActive ? 'border-b-2 border-orange-600 pb-0.5' : ''}>
                <img src={profile} className='h-7 w-7' alt='Profile' />
              </NavLink>
            </>
          ) : (
            <div className='whitespace-nowrap'>
              <Link to='/login' className='hover:text-orange-500'>Sign in</Link>
              {' | '}
              <Link to='/register' className='hover:text-orange-500'>Register</Link>
            </div>
          )}

          <Link to='/cart' className='relative text-xl whitespace-nowrap'>
            🛒
            {cartCount > 0 && (
              <span className='ml-1 inline-flex items-center justify-center rounded-full bg-orange-600 text-white text-xs font-bold px-1.5 py-0.5'>
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}

export default Header
