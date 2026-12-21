import React from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import { HeadphonesIcon, RotateCcwIcon, ShieldCheckIcon, TruckIcon } from './Icons'

const CURRENT_YEAR = new Date().getFullYear()

const trustItems = [
  {
    icon: TruckIcon,
    title: 'Free Shipping',
    desc: 'Complimentary delivery on your orders',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Secure Payments',
    desc: 'Protected Razorpay checkout & COD',
  },
  {
    icon: RotateCcwIcon,
    title: 'Easy Returns',
    desc: 'Simple, hassle-free shopping experience',
  },
  {
    icon: HeadphonesIcon,
    title: 'Customer Support',
    desc: 'Here to help whenever you need us',
  },
]

const Footer = () => {
  return (
    <footer className='mt-24'>
      {/* Trust Strip */}
      <div className='border-y border-ink-200/80 bg-surface-muted'>
        <div className='container-page py-10 sm:py-12'>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8'>
            {trustItems.map(({ icon: Icon, title, desc }) => (
              <div key={title} className='flex items-start gap-4'>
                <div className='h-11 w-11 rounded-2xl bg-white border border-ink-200/80 shadow-subtle flex items-center justify-center shrink-0 text-ink-900'>
                  <Icon className='w-5 h-5' />
                </div>
                <div>
                  <h3 className='font-display text-sm font-bold text-ink-900'>{title}</h3>
                  <p className='text-xs text-ink-500 mt-1 leading-relaxed'>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Dark Footer */}
      <div className='bg-ink-900 text-ink-300'>
        <div className='container-page py-14 sm:py-16'>
          <div className='grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12'>
            {/* Brand column */}
            <div className='md:col-span-5 space-y-4'>
              <Link to='/' className='inline-block'>
                <BrandLogo theme='dark' size='lg' />
              </Link>
              <p className='text-sm text-ink-400 leading-relaxed max-w-sm'>
                Curated essentials designed for everyday living. Quality products, transparent
                pricing, and a smooth checkout from cart to doorstep.
              </p>
            </div>

            {/* Links */}
            <div className='md:col-span-2 space-y-3'>
              <h4 className='text-xs font-semibold uppercase tracking-wider text-white'>Shop</h4>
              <ul className='space-y-2.5 text-sm'>
                <li>
                  <Link to='/' className='hover:text-white transition-colors'>
                    Home
                  </Link>
                </li>
                <li>
                  <a href='/#products' className='hover:text-white transition-colors'>
                    All Products
                  </a>
                </li>
                <li>
                  <Link to='/cart' className='hover:text-white transition-colors'>
                    Shopping Cart
                  </Link>
                </li>
              </ul>
            </div>

            <div className='md:col-span-2 space-y-3'>
              <h4 className='text-xs font-semibold uppercase tracking-wider text-white'>Account</h4>
              <ul className='space-y-2.5 text-sm'>
                <li>
                  <Link to='/profile' className='hover:text-white transition-colors'>
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link to='/profile#orders' className='hover:text-white transition-colors'>
                    Order History
                  </Link>
                </li>
                <li>
                  <Link to='/login' className='hover:text-white transition-colors'>
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to='/register' className='hover:text-white transition-colors'>
                    Register
                  </Link>
                </li>
              </ul>
            </div>

            <div className='md:col-span-3 space-y-3'>
              <h4 className='text-xs font-semibold uppercase tracking-wider text-white'>Payments</h4>
              <p className='text-sm text-ink-400 leading-relaxed'>
                Pay online securely with Razorpay (UPI, Cards &amp; Netbanking) or choose Cash on
                Delivery at checkout.
              </p>
              <div className='flex flex-wrap gap-2 pt-1'>
                <span className='inline-flex items-center rounded-md bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white'>
                  Razorpay
                </span>
                <span className='inline-flex items-center rounded-md bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white'>
                  UPI / Cards
                </span>
                <span className='inline-flex items-center rounded-md bg-white/10 border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-white'>
                  Cash on Delivery
                </span>
              </div>
            </div>
          </div>

          <div className='mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-500'>
            <p>© {CURRENT_YEAR} ShopSphere. All rights reserved.</p>
            <p>Modern Online Store</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
