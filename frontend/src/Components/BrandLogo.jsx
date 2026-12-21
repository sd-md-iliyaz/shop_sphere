import React from 'react'

const BrandLogo = ({ theme = 'light', size = 'md' }) => {
  const isDark = theme === 'dark'
  const iconSize = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-9 h-9' : 'w-8 h-8'
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'

  return (
    <span className='inline-flex items-center gap-2.5 select-none'>
      <svg
        xmlns='http://www.w3.org/2000/svg'
        viewBox='0 0 40 40'
        fill='none'
        className={`${iconSize} shrink-0`}
        aria-hidden='true'
      >
        <rect
          width='40'
          height='40'
          rx='11'
          fill={isDark ? '#FFFFFF' : '#111113'}
        />
        <circle
          cx='20'
          cy='20'
          r='10.2'
          stroke={isDark ? '#111113' : '#FFFFFF'}
          strokeWidth='2.3'
        />
        <ellipse
          cx='20'
          cy='20'
          rx='10.2'
          ry='4.3'
          stroke='#EA580C'
          strokeWidth='2'
          transform='rotate(-24 20 20)'
        />
        <circle cx='28.1' cy='14.6' r='2.6' fill='#EA580C' />
      </svg>
      <span
        className={`font-display font-extrabold tracking-tight leading-none ${textSize} ${
          isDark ? 'text-white' : 'text-ink-900'
        }`}
      >
        Shop<span className='text-brand-600'>Sphere</span>
      </span>
    </span>
  )
}

export default BrandLogo
