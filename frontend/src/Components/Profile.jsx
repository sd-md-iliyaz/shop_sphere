import React, { useContext, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import { ProfileSkeleton } from './Skeletons'
import { formatPrice } from './ProductCard'
import axiosInstance from '../../axiosInstance'
import { AuthContext } from '../Context/Authprovider'
import {
  CalendarIcon,
  CheckCircleIcon,
  EditIcon,
  LogoutIcon,
  MailIcon,
  MapPinIcon,
  PackageIcon,
  PhoneIcon,
  UserIcon,
  XIcon,
} from './Icons'

const statusPillClass = (value = '') => {
  const v = String(value).toLowerCase()
  if (['paid', 'delivered', 'completed', 'success'].includes(v)) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
  }
  if (['cancelled', 'failed', 'refunded'].includes(v)) {
    return 'bg-rose-50 text-rose-700 border-rose-200/80'
  }
  if (['pending', 'processing', 'shipped', 'confirmed'].includes(v)) {
    return 'bg-amber-50 text-amber-700 border-amber-200/80'
  }
  return 'bg-ink-100 text-ink-700 border-ink-200/80'
}

const Profile = () => {
  const [profile, setProfile] = useState({})
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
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
      setLoading(true)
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
      } finally {
        setLoading(false)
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
    setIsSaving(true)
    try {
      const response = await axiosInstance.patch('profile/', editForm)
      setProfile(response.data)
      setIsEditing(false)
      setMessage('Profile updated successfully.')
    } catch (error) {
      setMessage(error.response?.data?.detail || 'Failed to update profile.')
    } finally {
      setIsSaving(false)
    }
  }

  const totalSpent = orders
    .filter((o) => o.payment_status === 'paid' || o.payment_method === 'cod')
    .reduce((sum, o) => sum + Number(o.total_amount), 0)

  const username = profile.user?.username || 'Member'
  const initials = username
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U'

  return (
    <div className='min-h-screen flex flex-col bg-surface-muted/50'>
      <Header />

      <main className='flex-1 container-page py-8 sm:py-12'>
        {/* Heading */}
        <div className='flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-widest text-brand-600 mb-1.5'>
              Account
            </p>
            <h1 className='font-display text-3xl sm:text-4xl font-bold text-ink-900'>
              My Profile
            </h1>
            <p className='text-sm text-ink-500 mt-1'>
              Manage your personal details and track your orders.
            </p>
          </div>
          <button
            type='button'
            onClick={() => {
              setIsEditing((prev) => !prev)
              setMessage('')
            }}
            className={isEditing ? 'btn-secondary' : 'btn-primary'}
          >
            {isEditing ? (
              <>
                <XIcon className='w-4 h-4' />
                Cancel
              </>
            ) : (
              <>
                <EditIcon className='w-4 h-4' />
                Edit Profile
              </>
            )}
          </button>
        </div>

        <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
          {/* Sidebar Navigation */}
          <aside className='lg:col-span-3 lg:sticky lg:top-28'>
            <div className='rounded-3xl bg-white border border-ink-200/80 shadow-subtle p-3 space-y-1'>
              <a
                href='#overview'
                className='flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-ink-900 bg-surface-muted hover:bg-ink-100 transition-colors'
              >
                <UserIcon className='w-4 h-4 text-ink-700' />
                <span>Profile Overview</span>
              </a>
              <a
                href='#orders'
                className='flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-ink-600 hover:bg-surface-muted hover:text-ink-900 transition-colors'
              >
                <PackageIcon className='w-4 h-4' />
                <span>My Orders</span>
                {orders.length > 0 && (
                  <span className='ml-auto rounded-full bg-ink-100 px-2 py-0.5 text-[11px] font-bold text-ink-700 tabular-nums'>
                    {orders.length}
                  </span>
                )}
              </a>
              <a
                href='#overview'
                className='flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-ink-600 hover:bg-surface-muted hover:text-ink-900 transition-colors'
              >
                <MapPinIcon className='w-4 h-4' />
                <span>Address</span>
              </a>
              <button
                type='button'
                onClick={() => setIsEditing(true)}
                className='w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-ink-600 hover:bg-surface-muted hover:text-ink-900 transition-colors text-left'
              >
                <EditIcon className='w-4 h-4' />
                <span>Edit Details</span>
              </button>
              <div className='pt-2 mt-2 border-t border-ink-100'>
                <button
                  type='button'
                  onClick={handleLogout}
                  className='w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left'
                >
                  <LogoutIcon className='w-4 h-4' />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className='lg:col-span-9 space-y-6'>
            {message && (
              <div
                className={`flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium border animate-fade-in ${
                  message.toLowerCase().includes('fail')
                    ? 'bg-rose-50 text-rose-700 border-rose-200/80'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                }`}
              >
                <CheckCircleIcon className='w-4 h-4 shrink-0' />
                <span>{message}</span>
              </div>
            )}

            {loading ? (
              <ProfileSkeleton />
            ) : (
              <>
                {/* Profile Card */}
                <section
                  id='overview'
                  className='rounded-3xl bg-white border border-ink-200/80 shadow-subtle p-6 sm:p-8 scroll-mt-28 animate-fade-up'
                >
                  <div className='flex flex-col sm:flex-row gap-6 items-start pb-6 border-b border-ink-100'>
                    <div className='h-20 w-20 rounded-full bg-ink-900 text-white font-display text-2xl font-bold flex items-center justify-center shrink-0 ring-4 ring-surface-muted'>
                      {initials}
                    </div>
                    <div className='flex-1 min-w-0'>
                      <h2 className='font-display text-2xl font-bold text-ink-900 truncate'>
                        {profile.user?.username || '—'}
                      </h2>
                      <p className='text-sm text-ink-500 flex items-center gap-1.5 mt-1'>
                        <MailIcon className='w-4 h-4 shrink-0' />
                        <span className='truncate'>{profile.user?.email || '—'}</span>
                      </p>
                      <p className='text-xs text-ink-400 flex items-center gap-1.5 mt-2'>
                        <CalendarIcon className='w-3.5 h-3.5 shrink-0' />
                        Member since{' '}
                        {profile.user?.date_joined
                          ? new Date(profile.user.date_joined).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'long',
                              year: 'numeric',
                            })
                          : '—'}
                      </p>
                    </div>
                  </div>

                  <div className='pt-6'>
                    <h3 className='text-xs font-semibold uppercase tracking-wider text-ink-500 mb-4'>
                      Personal Information
                    </h3>

                    {isEditing ? (
                      <form onSubmit={handleSaveProfile} className='space-y-4 max-w-lg'>
                        <div>
                          <label htmlFor='profile-phone' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                            Phone Number
                          </label>
                          <input
                            id='profile-phone'
                            type='text'
                            value={editForm.phone}
                            onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                            placeholder='Enter phone number'
                            className='input-field'
                          />
                        </div>
                        <div>
                          <label htmlFor='profile-address' className='block text-xs font-semibold text-ink-700 mb-1.5'>
                            Address
                          </label>
                          <textarea
                            id='profile-address'
                            rows={3}
                            value={editForm.address}
                            onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                            placeholder='Enter delivery address'
                            className='input-field resize-none'
                          />
                        </div>
                        <div className='flex flex-wrap gap-3 pt-1'>
                          <button type='submit' disabled={isSaving} className='btn-primary'>
                            {isSaving ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button
                            type='button'
                            onClick={() => setIsEditing(false)}
                            className='btn-secondary'
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                        <div className='rounded-2xl bg-surface-muted border border-ink-200/60 p-4'>
                          <p className='text-xs font-semibold text-ink-500 flex items-center gap-1.5 mb-1'>
                            <PhoneIcon className='w-3.5 h-3.5' />
                            Phone Number
                          </p>
                          <p className='text-sm font-semibold text-ink-900'>
                            {profile.phone || 'Not provided'}
                          </p>
                        </div>
                        <div className='rounded-2xl bg-surface-muted border border-ink-200/60 p-4'>
                          <p className='text-xs font-semibold text-ink-500 flex items-center gap-1.5 mb-1'>
                            <MapPinIcon className='w-3.5 h-3.5' />
                            Saved Address
                          </p>
                          <p className='text-sm font-semibold text-ink-900'>
                            {profile.address || 'Not provided'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* KPI Summary Row */}
                <section className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                  <div className='rounded-3xl bg-white border border-ink-200/80 shadow-subtle p-6 flex items-center justify-between'>
                    <div>
                      <p className='text-xs font-semibold uppercase tracking-wider text-ink-500'>
                        Total Orders
                      </p>
                      <p className='font-display text-3xl font-extrabold text-ink-900 mt-1 tabular-nums'>
                        {orders.length}
                      </p>
                    </div>
                    <div className='h-12 w-12 rounded-2xl bg-surface-muted border border-ink-200/70 flex items-center justify-center text-ink-700'>
                      <PackageIcon className='w-5 h-5' />
                    </div>
                  </div>

                  <div className='rounded-3xl bg-ink-900 text-white shadow-card p-6 flex items-center justify-between'>
                    <div>
                      <p className='text-xs font-semibold uppercase tracking-wider text-ink-400'>
                        Total Spent
                      </p>
                      <p className='font-display text-3xl font-extrabold text-white mt-1 tabular-nums'>
                        ₹{formatPrice(totalSpent.toFixed(2))}
                      </p>
                    </div>
                    <div className='h-12 w-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-brand-500'>
                      <CheckCircleIcon className='w-5 h-5' />
                    </div>
                  </div>
                </section>

                {/* Recent Orders */}
                <section
                  id='orders'
                  className='rounded-3xl bg-white border border-ink-200/80 shadow-subtle p-6 sm:p-8 scroll-mt-28'
                >
                  <div className='flex items-center justify-between mb-6'>
                    <h2 className='font-display text-xl font-bold text-ink-900'>Recent Orders</h2>
                    <span className='text-xs font-medium text-ink-500 tabular-nums'>
                      {orders.length} {orders.length === 1 ? 'order' : 'orders'}
                    </span>
                  </div>

                  {orders.length === 0 ? (
                    <div className='rounded-2xl bg-surface-muted border border-ink-200/60 p-10 text-center'>
                      <div className='h-12 w-12 rounded-2xl bg-white border border-ink-200 flex items-center justify-center mx-auto mb-3 text-ink-400'>
                        <PackageIcon className='w-6 h-6' />
                      </div>
                      <p className='font-display text-base font-bold text-ink-900 mb-1'>
                        No orders yet
                      </p>
                      <p className='text-sm text-ink-500 mb-5'>
                        When you place an order, it will appear right here.
                      </p>
                      <Link to='/' className='btn-primary'>
                        Explore Products
                      </Link>
                    </div>
                  ) : (
                    <div className='space-y-4'>
                      {orders.map((order) => (
                        <article
                          key={order.id}
                          className='rounded-2xl border border-ink-200/80 p-5 hover:border-ink-300 transition-colors'
                        >
                          <div className='flex flex-wrap justify-between items-start gap-3 pb-3 border-b border-ink-100'>
                            <div>
                              <p className='font-display text-base font-bold text-ink-900 tabular-nums'>
                                Order #{order.id}
                              </p>
                              <p className='text-xs text-ink-500 mt-0.5'>
                                {new Date(order.created_at).toLocaleString('en-IN')}
                              </p>
                            </div>
                            <div className='flex flex-wrap gap-2 text-[11px] font-semibold'>
                              <span className='px-2.5 py-1 rounded-full bg-surface-muted border border-ink-200/80 text-ink-700 uppercase'>
                                {order.payment_method}
                              </span>
                              <span
                                className={`px-2.5 py-1 rounded-full border capitalize ${statusPillClass(
                                  order.payment_status
                                )}`}
                              >
                                {order.payment_status}
                              </span>
                              <span
                                className={`px-2.5 py-1 rounded-full border capitalize ${statusPillClass(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </div>
                          </div>

                          <ul className='py-3 space-y-2 text-sm text-ink-700'>
                            {order.items?.map((item) => (
                              <li key={item.id} className='flex justify-between gap-4'>
                                <span className='truncate'>
                                  {item.product_name}{' '}
                                  <span className='text-ink-400 font-medium'>× {item.quantity}</span>
                                </span>
                                <span className='font-semibold text-ink-900 tabular-nums whitespace-nowrap'>
                                  ₹{formatPrice(Number(item.price) * item.quantity)}
                                </span>
                              </li>
                            ))}
                          </ul>

                          <div className='pt-3 border-t border-ink-100 flex items-center justify-between'>
                            <span className='text-xs font-medium text-ink-500'>Order Total</span>
                            <span className='font-display text-lg font-bold text-ink-900 tabular-nums'>
                              ₹{formatPrice(order.total_amount)}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Profile
