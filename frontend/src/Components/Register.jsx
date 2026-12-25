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
    try {
      await axiosInstance.post('register/', form)
      alert('Account created successfully. Please log in.')
      navigate('/login')
    } catch (error) {
      setError(error.response?.data || { detail: 'Registration failed. Please try again.' })
    }
  }

  return (
    <div
      className='flex justify-center items-center min-h-screen text-white py-8'
      style={{ backgroundImage: `url(${registration})`, backgroundSize: 'cover' }}
    >
      <div className='w-full max-w-2xl p-8 rounded-xl shadow-2xl bg-black/50 backdrop-blur-sm mx-4'>
        <h1 className='text-3xl font-bold text-center mb-6'>Register</h1>
        <form onSubmit={handleRegister}>
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div>
              <label className='block mb-1'>Username</label>
              <input
                type='text'
                name='username'
                required
                placeholder='Enter username'
                className='p-2 rounded w-full text-black'
                value={form.username}
                onChange={handleForm}
              />
              {errors.username && <p className='text-red-400 text-xs mt-1'>{errors.username}</p>}
            </div>
            <div>
              <label className='block mb-1'>Email</label>
              <input
                type='email'
                name='email'
                required
                placeholder='Enter email'
                className='p-2 rounded w-full text-black'
                value={form.email}
                onChange={handleForm}
              />
              {errors.email && <p className='text-red-400 text-xs mt-1'>{errors.email}</p>}
            </div>
            <div>
              <label className='block mb-1'>Password</label>
              <input
                type='password'
                name='password'
                required
                placeholder='Enter password'
                className='p-2 rounded w-full text-black'
                value={form.password}
                onChange={handleForm}
              />
              {errors.password && <p className='text-red-400 text-xs mt-1'>{errors.password}</p>}
            </div>
            <div>
              <label className='block mb-1'>Confirm Password</label>
              <input
                type='password'
                name='confirmPassword'
                required
                placeholder='Confirm password'
                className='p-2 rounded w-full text-black'
                value={form.confirmPassword}
                onChange={handleForm}
              />
              {errors.confirmPassword && <p className='text-red-400 text-xs mt-1'>{errors.confirmPassword}</p>}
            </div>
            <div>
              <label className='block mb-1'>Phone</label>
              <input
                type='tel'
                name='phone'
                placeholder='Enter phone number'
                className='p-2 rounded w-full text-black'
                value={form.phone}
                onChange={handleForm}
              />
              {errors.phone && <p className='text-red-400 text-xs mt-1'>{errors.phone}</p>}
            </div>
            <div>
              <label className='block mb-1'>Address</label>
              <input
                type='text'
                name='address'
                placeholder='Enter address'
                className='p-2 rounded w-full text-black'
                value={form.address}
                onChange={handleForm}
              />
              {errors.address && <p className='text-red-400 text-xs mt-1'>{errors.address}</p>}
            </div>
          </div>
          {errors.detail && <p className='text-red-400 text-sm mt-3'>{errors.detail}</p>}
          <button className='mt-6 w-full py-2 px-5 bg-blue-500 hover:bg-blue-600 text-white rounded-md' type='submit'>
            Register
          </button>
        </form>
        <p className='text-sm text-center mt-4'>
          Already have an account? <Link to='/login' className='underline'>Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
