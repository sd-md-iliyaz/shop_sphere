import React, { useContext, useEffect, useState } from 'react'
import Header from './Header'
import Footer from './Footer'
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
        setOrders(Array.isArray(ordersRes.data) ? ordersRes.data : [])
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
    <div className='min-h-screen flex flex-col bg-slate-50/40'>
      <Header />
      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8'>
        <div className='flex flex-col md:flex-row gap-6 lg:gap-8'>
          <aside className='flex md:flex-col flex-wrap gap-1 md:w-56 shrink-0 bg-white border border-slate-200 rounded-xl shadow-sm p-2 h-fit'>
            <a href='#overview' className='flex items-center gap-2.5 p-2.5 sm:p-3 rounded-lg hover:bg-slate-100 text-sm font-medium transition-colors'>
              <img src={profile1} className='h-5 w-5 object-contain' alt='' />
              <span>Profile Overview</span>
            </a>
            <a href='#orders' className='flex items-center gap-2.5 p-2.5 sm:p-3 rounded-lg hover:bg-slate-100 text-sm font-medium transition-colors'>
              <img src={orderIcon} className='h-5 w-5 object-contain' alt='' />
              <span>My Orders</span>
            </a>
            <a href='#overview' className='flex items-center gap-2.5 p-2.5 sm:p-3 rounded-lg hover:bg-slate-100 text-sm font-medium transition-colors'>
              <img src={addressIcon} className='h-5 w-5 object-contain' alt='' />
              <span>Address</span>
            </a>
            <button
              type='button'
              onClick={() => setIsEditing(true)}
              className='flex items-center gap-2.5 p-2.5 sm:p-3 rounded-lg hover:bg-slate-100 text-left text-sm font-medium transition-colors'
            >
              <img src={settings} className='h-5 w-5 object-contain' alt='' />
              <span>Edit Details</span>
            </button>
            <button
              type='button'
              onClick={handleLogout}
              className='flex items-center gap-2.5 p-2.5 sm:p-3 rounded-lg hover:bg-red-50 text-left text-sm font-medium text-red-600 transition-colors'
            >
              <img src={logout} className='h-5 w-5 object-contain' alt='' />
              <span>Logout</span>
            </button>
          </aside>

          <div className='flex-1 space-y-6 min-w-0'>
            <div className='flex flex-wrap items-center justify-between gap-4'>
              <div>
                <h1 className='text-2xl sm:text-3xl font-bold text-slate-900'>My Profile</h1>
                <p className='text-sm text-slate-600'>Manage your account and view your orders</p>
              </div>
              <button
                type='button'
                onClick={() => setIsEditing(!isEditing)}
                className='py-2 px-5 bg-blue-600 text-white hover:bg-blue-700 rounded-lg whitespace-nowrap text-sm font-semibold transition-colors'
              >
                {isEditing ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {message && (
              <p className='text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2.5'>
                {message}
              </p>
            )}

            <section id='overview' className='bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm'>
              <div className='flex flex-col sm:flex-row gap-6 sm:gap-8 items-start'>
                <img
                  src={profile_img}
                  className='h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover border-2 border-slate-200 shrink-0'
                  alt='Profile'
                />
                <div className='flex-1 w-full min-w-0'>
                  <h2 className='text-xl font-bold text-slate-900 mb-4'>Personal Information</h2>
                  {isEditing ? (
                    <form onSubmit={handleSaveProfile} className='space-y-3 max-w-md'>
                      <div>
                        <label className='block text-sm font-medium text-slate-700 mb-1'>Phone Number</label>
                        <input
                          type='text'
                          value={editForm.phone}
                          onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                          className='w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                        />
                      </div>
                      <div>
                        <label className='block text-sm font-medium text-slate-700 mb-1'>Address</label>
                        <textarea
                          rows={3}
                          value={editForm.address}
                          onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                          className='w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500'
                        />
                      </div>
                      <button
                        type='submit'
                        className='py-2 px-5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-semibold transition-colors'
                      >
                        Save Changes
                      </button>
                    </form>
                  ) : (
                    <div className='grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-8 text-sm'>
                      <p className='font-semibold text-slate-600'>Account Name</p>
                      <p className='text-slate-900'>{profile.user?.username || '—'}</p>
                      <p className='font-semibold text-slate-600'>Email Address</p>
                      <p className='text-slate-900 break-all'>{profile.user?.email || '—'}</p>
                      <p className='font-semibold text-slate-600'>Phone Number</p>
                      <p className='text-slate-900'>{profile.phone || '—'}</p>
                      <p className='font-semibold text-slate-600'>Address</p>
                      <p className='text-slate-900'>{profile.address || '—'}</p>
                      <p className='font-semibold text-slate-600'>Member Since</p>
                      <p className='text-slate-900'>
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
              <div className='bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6 h-fit'>
                <h2 className='text-lg font-bold text-slate-900 mb-4'>Order Summary</h2>
                <div className='space-y-3 text-sm'>
                  <div className='flex justify-between'>
                    <span className='text-slate-600'>Total Orders</span>
                    <span className='font-bold text-slate-900'>{orders.length}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-slate-600'>Total Spent</span>
                    <span className='font-bold text-orange-600'>₹{totalSpent.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div id='orders' className='lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm p-5 sm:p-6'>
                <h2 className='text-lg font-bold text-slate-900 mb-4'>Recent Orders</h2>
                {orders.length === 0 ? (
                  <p className='text-slate-500 text-sm'>You have not placed any orders yet.</p>
                ) : (
                  <div className='space-y-4'>
                    {orders.map((order) => (
                      <div key={order.id} className='border border-slate-200 rounded-xl p-4 hover:border-slate-300 transition-colors'>
                        <div className='flex flex-wrap justify-between items-center gap-2 mb-2'>
                          <p className='font-bold text-slate-900'>Order #{order.id}</p>
                          <div className='flex flex-wrap gap-2 text-xs font-medium'>
                            <span className='px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 uppercase'>
                              {order.payment_method}
                            </span>
                            <span className='px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 capitalize'>
                              {order.payment_status}
                            </span>
                            <span className='px-2.5 py-1 rounded-full bg-green-50 text-green-700 capitalize'>
                              {order.status}
                            </span>
                          </div>
                        </div>
                        <p className='text-xs text-slate-500 mb-2'>
                          {new Date(order.created_at).toLocaleString('en-IN')}
                        </p>
                        <ul className='text-sm text-slate-700 space-y-1 mb-2'>
                          {order.items?.map((item) => (
                            <li key={item.id} className='flex justify-between gap-3'>
                              <span className='truncate'>
                                {item.product_name} × {item.quantity}
                              </span>
                              <span className='whitespace-nowrap font-medium'>
                                ₹{Number(item.price) * item.quantity}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <p className='text-right font-bold text-slate-900 pt-2 border-t border-slate-100'>
                          Total: ₹{order.total_amount}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Profile
