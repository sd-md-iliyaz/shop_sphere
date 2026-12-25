import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import registration from '../assets/registration.jpg'
import axiosInstance from '../../axiosInstance'

const Register = () => {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  })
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

  return (
    <div
      className='flex justify-center items-center min-h-screen text-white px-4 py-8'
      style={{ backgroundImage: `url(${registration})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div className='w-full max-w-2xl p-6 sm:p-10 rounded-2xl shadow-2xl bg-black/55 backdrop-blur-md border border-white/15'>
        <h1 className='text-3xl font-bold text-center mb-2'>Register</h1>
        <p className='text-center text-sm text-white/75 mb-6'>Create your ShopSphere account</p>

        <form onSubmit={handleRegister}>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div>
              <label className='block text-sm mb-1'>Username</label>
              <input
                type='text'
                name='username'
                required
                placeholder='Enter username'
                className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                value={form.username}
                onChange={handleForm}
              />
              {errors.username && <p className='text-red-300 text-xs mt-1'>{errors.username}</p>}
            </div>
            <div>
              <label className='block text-sm mb-1'>Email</label>
              <input
                type='email'
                name='email'
                required
                placeholder='Enter email'
                className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                value={form.email}
                onChange={handleForm}
              />
              {errors.email && <p className='text-red-300 text-xs mt-1'>{errors.email}</p>}
            </div>
            <div>
              <label className='block text-sm mb-1'>Password</label>
              <input
                type='password'
                name='password'
                required
                placeholder='Enter password'
                className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                value={form.password}
                onChange={handleForm}
              />
              {errors.password && <p className='text-red-300 text-xs mt-1'>{errors.password}</p>}
            </div>
            <div>
              <label className='block text-sm mb-1'>Confirm Password</label>
              <input
                type='password'
                name='confirmPassword'
                required
                placeholder='Confirm password'
                className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                value={form.confirmPassword}
                onChange={handleForm}
              />
              {errors.confirmPassword && <p className='text-red-300 text-xs mt-1'>{errors.confirmPassword}</p>}
            </div>
            <div>
              <label className='block text-sm mb-1'>Phone</label>
              <input
                type='tel'
                name='phone'
                placeholder='Enter phone number'
                className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                value={form.phone}
                onChange={handleForm}
              />
              {errors.phone && <p className='text-red-300 text-xs mt-1'>{errors.phone}</p>}
            </div>
            <div>
              <label className='block text-sm mb-1'>Address</label>
              <input
                type='text'
                name='address'
                placeholder='Enter address'
                className='px-3 py-2.5 rounded-lg w-full text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
                value={form.address}
                onChange={handleForm}
              />
              {errors.address && <p className='text-red-300 text-xs mt-1'>{errors.address}</p>}
            </div>
          </div>
          {errors.detail && (
            <p className='text-red-300 bg-red-900/40 border border-red-400/40 rounded-lg px-3 py-2 text-sm mt-4'>
              {errors.detail}
            </p>
          )}
          <button
            className='mt-6 w-full py-2.5 px-5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors disabled:opacity-50'
            type='submit'
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className='text-sm text-center mt-5 text-white/85'>
          Already have an account?{' '}
          <Link to='/login' className='underline font-medium hover:text-white'>
            Login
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

export default Register
