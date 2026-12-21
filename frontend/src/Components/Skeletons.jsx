import React from 'react'

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6'>
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className='rounded-2xl border border-ink-200/70 overflow-hidden bg-white'
      >
        <div className='aspect-square w-full skeleton' />
        <div className='p-5 space-y-3'>
          <div className='h-3.5 w-20 rounded-full skeleton' />
          <div className='h-4 w-4/5 rounded-full skeleton' />
          <div className='h-4 w-3/5 rounded-full skeleton' />
          <div className='h-6 w-24 rounded-full skeleton mt-2' />
          <div className='h-10 w-full rounded-full skeleton mt-3' />
        </div>
      </div>
    ))}
  </div>
)

export const ProductDetailSkeleton = () => (
  <div className='grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start'>
    <div className='aspect-square w-full rounded-3xl skeleton' />
    <div className='space-y-5 pt-2'>
      <div className='h-4 w-28 rounded-full skeleton' />
      <div className='h-10 w-4/5 rounded-xl skeleton' />
      <div className='h-5 w-36 rounded-full skeleton' />
      <div className='h-9 w-32 rounded-xl skeleton' />
      <div className='space-y-2.5 pt-4'>
        <div className='h-4 w-full rounded-full skeleton' />
        <div className='h-4 w-11/12 rounded-full skeleton' />
        <div className='h-4 w-3/4 rounded-full skeleton' />
      </div>
      <div className='h-12 w-full sm:w-64 rounded-full skeleton mt-6' />
    </div>
  </div>
)

export const ProfileSkeleton = () => (
  <div className='space-y-6'>
    <div className='rounded-3xl border border-ink-200/80 bg-white p-8'>
      <div className='flex items-center gap-5'>
        <div className='h-20 w-20 rounded-full skeleton shrink-0' />
        <div className='space-y-2.5 flex-1'>
          <div className='h-6 w-44 rounded-full skeleton' />
          <div className='h-4 w-60 rounded-full skeleton' />
        </div>
      </div>
    </div>
    <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
      <div className='h-28 rounded-2xl skeleton' />
      <div className='h-28 rounded-2xl skeleton' />
    </div>
    <div className='h-56 rounded-3xl skeleton' />
  </div>
)
