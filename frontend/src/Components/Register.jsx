import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

const Register = () => {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setError] = useState({})
  const navigate = useNavigate()

  const handleForm = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError({})
    setIsSubmitting(true)
    try {
      await axiosInstance.post('register/', form)
      alert('Account created successfully. Please log in.')
      navigate('/login')
    } catch (error) {
      setError(error.response?.data || { detail: 'Registration failed. Please try again.' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderFieldError = (err) => {
    if (!err) return null
    const text = Array.isArray(err) ? err.join(' ') : String(err)
    return <p className='text-rose-600 text-xs mt-1.5 font-medium'>{text}</p>
  }

  return (
    <div className='min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white'>
      {/* Left Visual Panel */}
      <div className='hidden lg:flex lg:col-span-5 relative overflow-hidden bg-ink-900'>
        <img
          src={authVisual}
          alt='ShopSphere modern retail space'
          className='absolute inset-0 w-full h-full object-cover'
        />
        <div className='absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/25 to-ink-950/35' />

        <div className='relative z-10 flex flex-col justify-between p-12 w-full'>
          <Link to='/' className='inline-block w-fit'>
            <BrandLogo theme='dark' size='lg' />
          </Link>

          <div className='max-w-sm'>
            <p className='text-xs font-semibold uppercase tracking-widest text-brand-500 mb-3'>
              Join ShopSphere
            </p>
            <h2 className='font-display text-3xl xl:text-4xl font-bold text-white leading-tight'>
              Create your account in under a minute.
            </h2>
            <p className='mt-3 text-sm text-ink-200 leading-relaxed'>
              Manage orders, save your delivery details, and check out faster on every visit.
            </p>
            <div className='mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2 text-xs font-medium text-white'>
              <ShieldCheckIcon className='w-4 h-4 text-emerald-400' />
              Your details stay private &amp; secure
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className='lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14'>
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

        <div className='w-full max-w-xl mx-auto py-10 animate-fade-up'>
          <div className='mb-8'>
            <h1 className='font-display text-3xl sm:text-4xl font-bold text-ink-900 tracking-tight'>
              Create account
            </h1>
            <p className='text-sm text-ink-500 mt-2'>
              Fill in your details below to get started with ShopSphere.
            </p>
          </div>

          <form onSubmit={handleRegister} className='space-y-5'>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5'>
              <div>
                <label htmlFor='username' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                  Username <span className='text-brand-600'>*</span>
                </label>
                <input
                  id='username'
                  type='text'
                  name='username'
                  required
                  autoComplete='username'
                  placeholder='Choose a username'
                  className='input-field'
                  value={form.username}
                  onChange={handleForm}
                />
                {renderFieldError(errors.username)}
              </div>

              <div>
                <label htmlFor='email' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                  Email Address <span className='text-brand-600'>*</span>
                </label>
                <input
                  id='email'
                  type='email'
                  name='email'
                  required
                  autoComplete='email'
                  placeholder='you@example.com'
                  className='input-field'
                  value={form.email}
                  onChange={handleForm}
                />
                {renderFieldError(errors.email)}
              </div>

              <div>
                <label htmlFor='password' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                  Password <span className='text-brand-600'>*</span>
                </label>
                <div className='relative'>
                  <input
                    id='password'
                    type={showPassword ? 'text' : 'password'}
                    name='password'
                    required
                    autoComplete='new-password'
                    placeholder='Create password'
                    className='input-field pr-11'
                    value={form.password}
                    onChange={handleForm}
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
                {renderFieldError(errors.password)}
              </div>

              <div>
                <label htmlFor='confirmPassword' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                  Confirm Password <span className='text-brand-600'>*</span>
                </label>
                <div className='relative'>
                  <input
                    id='confirmPassword'
                    type={showConfirmPassword ? 'text' : 'password'}
                    name='confirmPassword'
                    required
                    autoComplete='new-password'
                    placeholder='Repeat password'
                    className='input-field pr-11'
                    value={form.confirmPassword}
                    onChange={handleForm}
                  />
                  <button
                    type='button'
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 transition-colors p-1'
                  >
                    {showConfirmPassword ? <EyeOffIcon className='w-4 h-4' /> : <EyeIcon className='w-4 h-4' />}
                  </button>
                </div>
                {renderFieldError(errors.confirmPassword)}
              </div>

              <div>
                <label htmlFor='phone' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                  Phone Number <span className='text-ink-400 font-normal'>(optional)</span>
                </label>
                <input
                  id='phone'
                  type='tel'
                  name='phone'
                  autoComplete='tel'
                  placeholder='Enter phone number'
                  className='input-field'
                  value={form.phone}
                  onChange={handleForm}
                />
                {renderFieldError(errors.phone)}
              </div>

              <div>
                <label htmlFor='address' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                  Address <span className='text-ink-400 font-normal'>(optional)</span>
                </label>
                <input
                  id='address'
                  type='text'
                  name='address'
                  autoComplete='street-address'
                  placeholder='Enter your address'
                  className='input-field'
                  value={form.address}
                  onChange={handleForm}
                />
                {renderFieldError(errors.address)}
              </div>
            </div>

            {errors.detail && (
              <div className='flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200/80 px-4 py-3 text-sm text-rose-700'>
                <AlertCircleIcon className='w-4 h-4 shrink-0 mt-0.5 text-rose-500' />
                <span>{Array.isArray(errors.detail) ? errors.detail.join(' ') : String(errors.detail)}</span>
              </div>
            )}

            <button
              type='submit'
              disabled={isSubmitting}
              className='btn-primary w-full py-3.5 text-[15px] mt-2'
            >
              {isSubmitting ? (
                <>
                  <span className='h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin' />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRightIcon className='w-4 h-4' />
                </>
              )}
            </button>
          </form>

          <p className='text-sm text-center text-ink-500 mt-8'>
            Already have an account?{' '}
            <Link to='/login' className='font-semibold text-ink-900 hover:text-brand-600 underline underline-offset-4 transition-colors'>
              Sign in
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

export default Register
