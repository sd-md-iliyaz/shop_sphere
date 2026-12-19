import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <>
      <footer className='w-full text-center mt-20 flex justify-center items-center gap-6'>
        <Link className='h-10 w-48 mx-5'>⛟ <b>Free Shipping</b></Link>
        <Link className='h-10 w-48 mx-5'>🛡 <b>Secure Payment</b></Link>
        <Link className='h-10 w-48 mx-5'>🗘 <b>Easy Returns</b></Link>
        <Link className='h-10 w-48 mx-5'>🎧 <b>24/7 support</b></Link>
      </footer>
    </>
  )
}

export default Footer
