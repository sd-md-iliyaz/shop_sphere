import React, { useContext, useEffect, useState } from 'react'
import Header from './Header'
import { useNavigate } from 'react-router-dom'
import profile1 from '../assets/profile.png'
import orderIcon from '../assets/order.png'
import addressIcon from '../assets/address .png'
import settings from '../assets/settings.png'
import logout from '../assets/logout.png'
import profile_img from '../assets/profile.jpeg'
import axiosInstance from '../../axiosInstance'
import { AuthContext } from '../Context/Authprovider'

const Profile = () => {
  const [profile, setProfile] = useState({})
  const [orders, setOrders] = useState([])
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({ phone: '', address: '' })
  const [message, setMessage] = useState('')
  const { isLoggedIn, setIsLoggedIn } = useContext(AuthContext)
  const navigate = useNavigate()

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }
    const loadData = async () => {
      try {
        const [profileRes, ordersRes] = await Promise.all([
          axiosInstance.get('profile/'),
          axiosInstance.get('orders/'),
        ])
        setProfile(profileRes.data)
        setEditForm({
          phone: profileRes.data.phone || '',
          address: profileRes.data.address || '',
        })
        setOrders(ordersRes.data)
      } catch (error) {
        console.log(error.response?.data || error.message)
      }
    }
    loadData()
  }, [isLoggedIn, navigate])

  const handleLogout = () => {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setIsLoggedIn(false)
    navigate('/')
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setMessage('')
    try {
      const response = await axiosInstance.patch('profile/', editForm)
      setProfile(response.data)
      setIsEditing(false)
      setMessage('Profile updated successfully.')
    } catch (error) {
      setMessage(error.response?.data?.detail || 'Failed to update profile.')
    }
  }

  const totalSpent = orders
    .filter((o) => o.payment_status === 'paid' || o.payment_method === 'cod')
    .reduce((sum, o) => sum + Number(o.total_amount), 0)

  return (
    <>
      <Header />
      <div className='mx-8 md:mx-14 min-h-screen py-6'>
        <div className='flex flex-col md:flex-row gap-8'>
          <aside className='flex flex-col gap-1 md:w-60 shrink-0'>
            <a href='#overview' className='flex items-center gap-3 p-3 rounded hover:bg-slate-100'>
              <img src={profile1} className='h-5 w-5 object-contain' alt='' />
              <span>Profile Overview</span>
            </a>
            <a href='#orders' className='flex items-center gap-3 p-3 rounded hover:bg-slate-100'>
              <img src={orderIcon} className='h-5 w-5 object-contain' alt='' />
              <span>My Orders</span>
            </a>
            <a href='#overview' className='flex items-center gap-3 p-3 rounded hover:bg-slate-100'>
              <img src={addressIcon} className='h-5 w-5 object-contain' alt='' />
              <span>Address</span>
            </a>
            <button
              type='button'
              onClick={() => setIsEditing(true)}
              className='flex items-center gap-3 p-3 rounded hover:bg-slate-100 text-left'
            >
              <img src={settings} className='h-5 w-5 object-contain' alt='' />
              <span>Edit Details</span>
            </button>
            <button
              type='button'
              onClick={handleLogout}
              className='flex items-center gap-3 p-3 rounded hover:bg-red-50 text-left text-red-600'
            >
              <img src={logout} className='h-5 w-5 object-contain' alt='' />
              <span>Logout</span>
            </button>
          </aside>

          <main className='flex-1 space-y-8'>
            <div className='flex items-center justify-between'>
              <div>
                <h1 className='text-3xl font-bold'>My Profile</h1>
                <p className='text-slate-600'>Manage your account and view your orders</p>
              </div>
              <button
                type='button'
                onClick={() => setIsEditing(!isEditing)}
                className='py-2 px-5 bg-blue-500 text-white hover:bg-blue-600 rounded-md whitespace-nowrap'
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {message && (
              <p className='text-sm text-green-700 bg-green-50 border border-green-200 rounded px-4 py-2'>
                {message}
              </p>
            )}

            <section id='overview' className='bg-white border border-slate-200 rounded-xl p-6 shadow-sm'>
              <div className='flex flex-col sm:flex-row gap-8 items-start'>
                <img src={profile_img} className='h-24 w-24 rounded-full object-cover' alt='Profile' />
                <div className='flex-1'>
                  <h2 className='text-xl font-bold mb-4'>Personal Information</h2>
                  {isEditing ? (
                    <form onSubmit={handleSaveProfile} className='space-y-3 max-w-md'>
                      <div>
                        <label className='block text-sm font-medium mb-1'>Phone Number</label>
                        <input
                          type='text'
                          value={editForm.phone}
                          onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                          className='w-full border border-slate-300 rounded px-3 py-2'
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium mb-1'>Address</label>
                        <textarea
                          rows={3}
                          value={editForm.address}
                          onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                          className='w-full border border-slate-300 rounded px-3 py-2'
                        />
                      </div>
                      <button
                        type='submit'
                        className='py-2 px-5 bg-blue-500 text-white rounded-md hover:bg-blue-600'
                      >
                        Save Changes
                      </button>
                    </form>
                  ) : (
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-8 text-sm'>
                      <p className='font-bold text-slate-600'>Account Name</p>
                      <p>{profile.user?.username || '—'}</p>
                      <p className='font-bold text-slate-600'>Email Address</p>
                      <p>{profile.user?.email || '—'}</p>
                      <p className='font-bold text-slate-600'>Phone Number</p>
                      <p>{profile.phone || '—'}</p>
                      <p className='font-bold text-slate-600'>Address</p>
                      <p>{profile.address || '—'}</p>
                      <p className='font-bold text-slate-600'>Member Since</p>
                      <p>
                        {profile.user?.date_joined
                          ? new Date(profile.user.date_joined).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })
                          : '—'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
              <div className='bg-slate-50 border border-slate-200 rounded-xl p-6'>
                <h2 className='text-xl font-bold mb-4'>Order Summary</h2>
                <div className='space-y-2 text-sm'>
                  <div className='flex justify-between'>
                    <span>Total Orders</span>
                    <span className='font-bold'>{orders.length}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span>Total Spent</span>
                    <span className='font-bold'>₹{totalSpent.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div id='orders' className='lg:col-span-2 bg-white border border-slate-200 rounded-xl p-6'>
                <h2 className='text-xl font-bold mb-4'>Recent Orders</h2>
                {orders.length === 0 ? (
                  <p className='text-slate-500 text-sm'>You have not placed any orders yet.</p>
                ) : (
                  <div className='space-y-4'>
                    {orders.map((order) => (
                      <div key={order.id} className='border border-slate-200 rounded-lg p-4'>
                        <div className='flex flex-wrap justify-between items-center gap-2 mb-2'>
                          <p className='font-bold'>Order #{order.id}</p>
                          <div className='flex gap-2 text-xs'>
                            <span className='px-2 py-1 rounded bg-slate-100 uppercase'>
                              {order.payment_method}
                            </span>
                            <span className='px-2 py-1 rounded bg-blue-50 text-blue-700 capitalize'>
                              {order.payment_status}
                            </span>
                            <span className='px-2 py-1 rounded bg-green-50 text-green-700 capitalize'>
                              {order.status}
                            </span>
                          </div>
                        </div>
                        <p className='text-xs text-slate-500 mb-2'>
                          {new Date(order.created_at).toLocaleString('en-IN')}
                        </p>
                        <ul className='text-sm text-slate-700 space-y-1 mb-2'>
                          {order.items?.map((item) => (
                            <li key={item.id} className='flex justify-between'>
                              <span>
                                {item.product_name} × {item.quantity}
                              </span>
                              <span>₹{Number(item.price) * item.quantity}</span>
                            </li>
                          ))}
                        </ul>
                        <p className='text-right font-bold'>Total: ₹{order.total_amount}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </main>
        </div>
      </div>
    </>
  )
}

export default Profile
