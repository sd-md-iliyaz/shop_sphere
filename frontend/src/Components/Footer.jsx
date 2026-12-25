import React from 'react'

const Footer = () => {
  return (
    <footer className='w-full mt-16 border-t border-slate-200 bg-slate-50'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-sm text-slate-700'>
        <span className='flex items-center justify-center gap-2'>
          <span>⛟</span> <b>Free Shipping</b>
        </span>
        <span className='flex items-center justify-center gap-2'>
          <span>🛡</span> <b>Secure Payment</b>
        </span>
        <span className='flex items-center justify-center gap-2'>
          <span>🗘</span> <b>Easy Returns</b>
        </span>
        <span className='flex items-center justify-center gap-2'>
          <span>🎧</span> <b>24/7 Support</b>
        </span>
      </div>
      <p className='text-center text-xs text-slate-400 pb-6'>
        © ShopSphere. All rights reserved.
      </p>
    </footer>
  )
}

export default Footer
