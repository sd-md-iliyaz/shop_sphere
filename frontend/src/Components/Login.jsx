import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../Context/Authprovider'
import authVisual from '../assets/auth-visual.jpg'
import axiosInstance from '../../axiosInstance'
import BrandLogo from './BrandLogo'
import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  ShieldCheckIcon,
} from './Icons'

const CURRENT_YEAR = new Date().getFullYear()

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
    <div className='min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white'>
      {/* Left Visual Panel */}
      <div className='hidden lg:flex lg:col-span-6 relative overflow-hidden bg-ink-900'>
        <img
          src={authVisual}
          alt='ShopSphere modern retail space'
          className='absolute inset-0 w-full h-full object-cover'
        />
        <div className='absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/25 to-ink-950/35' />

        <div className='relative z-10 flex flex-col justify-between p-12 w-full'>
          <Link to='/' className='inline-block w-fit'>
            <BrandLogo theme='dark' size='lg' />
          </Link>

          <div className='max-w-md'>
            <p className='text-xs font-semibold uppercase tracking-widest text-brand-500 mb-3'>
              Welcome Back
            </p>
            <h2 className='font-display text-3xl xl:text-4xl font-bold text-white leading-tight'>
              Everything you love, all in one curated store.
            </h2>
            <p className='mt-3 text-sm text-ink-200 leading-relaxed'>
              Sign in to access your saved profile, view order history, and enjoy seamless checkout.
            </p>
            <div className='mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2 text-xs font-medium text-white'>
              <ShieldCheckIcon className='w-4 h-4 text-emerald-400' />
              Protected with encrypted authentication
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className='lg:col-span-6 flex flex-col justify-between p-6 sm:p-10 lg:p-14'>
        <div className='flex items-center justify-between'>
          <Link to='/' className='lg:hidden'>
            <BrandLogo />
          </Link>
          <Link
            to='/'
            className='inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900 transition-colors ml-auto'
          >
            <ArrowLeftIcon className='w-4 h-4' />
            Back to store
          </Link>
        </div>

        <div className='w-full max-w-md mx-auto py-12 animate-fade-up'>
          <div className='mb-8'>
            <h1 className='font-display text-3xl sm:text-4xl font-bold text-ink-900 tracking-tight'>
              Sign in
            </h1>
            <p className='text-sm text-ink-500 mt-2'>
              Enter your account details to continue to ShopSphere.
            </p>
          </div>

          <form onSubmit={handleLogin} className='space-y-5'>
            <div>
              <label htmlFor='username' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                Username
              </label>
              <input
                id='username'
                type='text'
                name='username'
                required
                autoComplete='username'
                placeholder='Enter your username'
                className='input-field'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div>
              <label htmlFor='password' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                Password
              </label>
              <div className='relative'>
                <input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  name='password'
                  required
                  autoComplete='current-password'
                  placeholder='Enter your password'
                  className='input-field pr-11'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type='button'
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className='absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 transition-colors p-1'
                >
                  {showPassword ? <EyeOffIcon className='w-4 h-4' /> : <EyeIcon className='w-4 h-4' />}
                </button>
              </div>
            </div>

            {errors && (
              <div className='flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200/80 px-4 py-3 text-sm text-rose-700'>
                <AlertCircleIcon className='w-4 h-4 shrink-0 mt-0.5 text-rose-500' />
                <span>{errors}</span>
              </div>
            )}

            <button
              type='submit'
              disabled={isSubmitting}
              className='btn-primary w-full py-3.5 text-[15px]'
            >
              {isSubmitting ? (
                <>
                  <span className='h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin' />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRightIcon className='w-4 h-4' />
                </>
              )}
            </button>
          </form>

          <p className='text-sm text-center text-ink-500 mt-8'>
            Don&apos;t have an account?{' '}
            <Link to='/register' className='font-semibold text-ink-900 hover:text-brand-600 underline underline-offset-4 transition-colors'>
              Create an account
            </Link>
          </p>
        </div>

        <p className='text-xs text-ink-400 text-center lg:text-left'>
          © {CURRENT_YEAR} ShopSphere
        </p>
      </div>
    </div>
  )
}

export default Login
