import React, { useContext, useState } from 'react'
import { AuthContext } from '../Context/Authprovider'
import { Link, useNavigate } from 'react-router-dom'
import registration from '../assets/registration.jpg'
import axiosInstance from '../../axiosInstance'

const Login = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState('')
  const { setIsLoggedIn } = useContext(AuthContext)
  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setErrors('')
    try {
      const response = await axiosInstance.post('token/', { username, password })
      localStorage.setItem('accessToken', response.data.access)
      localStorage.setItem('refreshToken', response.data.refresh)
      setIsLoggedIn(true)
      navigate('/')
    } catch {
      setErrors('Invalid username or password')
    }
  }

  return (
    <div
      className='flex justify-center items-center min-h-screen bg-slate-200 text-white'
      style={{ backgroundImage: `url(${registration})`, backgroundSize: 'cover' }}
    >
      <div className='w-96 p-10 rounded-xl shadow-2xl bg-black/50 backdrop-blur-sm'>
        <h1 className='text-3xl font-bold text-center mb-6'>Login</h1>
        <form onSubmit={handleLogin} className='space-y-4'>
          <div>
            <label className='block mb-1'>Username</label>
            <input
              type='text'
              name='username'
              required
              placeholder='Enter username'
              className='p-2 rounded w-full text-black'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className='block mb-1'>Password</label>
            <input
              type='password'
              name='password'
              required
              placeholder='Enter password'
              className='p-2 rounded w-full text-black'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {errors && <p className='text-red-400 text-sm'>{errors}</p>}
          <button className='w-full py-2 px-5 bg-blue-500 hover:bg-blue-600 text-white rounded-md' type='submit'>
            Login
          </button>
        </form>
        <p className='text-sm text-center mt-4'>
          Don&apos;t have an account? <Link to='/register' className='underline'>Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
