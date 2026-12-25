import React, { useContext, useState } from 'react'
import { AuthContext } from '../Context/Authprovider'
import { Link, useNavigate } from 'react-router-dom'
import registration from '../assets/registration.jpg'
import axiosInstance from '../../axiosInstance'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState('')
  const { setIsLoggedIn } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setErrors('')
    setIsSubmitting(true)
    try {
      const response = await axiosInstance.post('token/', { username, password })
      localStorage.setItem('accessToken', response.data.access)
      localStorage.setItem('refreshToken', response.data.refresh)
      setIsLoggedIn(true)
      navigate('/')
    } catch {
      setErrors('Invalid username or password')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className='flex justify-center items-center min-h-screen bg-slate-200 text-white px-4 py-8'
      style={{ backgroundImage: `url(${registration})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className='w-full max-w-md p-6 sm:p-10 rounded-2xl shadow-2xl bg-black/55 backdrop-blur-md border border-white/15'>
        <h1 className='text-3xl font-bold text-center mb-2'>Login</h1>
        <p className='text-center text-sm text-white/75 mb-6'>Sign in to your ShopSphere account</p>

        <form onSubmit={handleLogin} className='space-y-4'>
          <div>
            <label className='block text-sm mb-1'>Username</label>
            <input
              type='text'
              name='username'
              required
              placeholder='Enter username'
              className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className='block text-sm mb-1'>Password</label>
            <input
              type='password'
              name='password'
              required
              placeholder='Enter password'
              className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {errors && (
            <p className='text-red-300 bg-red-900/40 border border-red-400/40 rounded-lg px-3 py-2 text-sm'>
              {errors}
            </p>
          )}
          <button
            className='w-full py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors disabled:opacity-50'
            type='submit'
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className='text-sm text-center mt-5 text-white/85'>
          Don&apos;t have an account?{' '}
          <Link to='/register' className='underline font-medium hover:text-white'>
            Register
          </Link>
        </p>
        <p className='text-xs text-center mt-3'>
          <Link to='/' className='text-white/70 hover:text-white'>
            ← Back to ShopSphere
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
