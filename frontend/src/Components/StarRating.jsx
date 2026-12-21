import React from 'react'

const StarRating = ({ rating = 0, showValue = true, size = 'sm' }) => {
  const numericRating = Number(rating) || 0
  const starSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5'

  return (
    <div className='inline-flex items-center gap-1.5'>
      <div className='inline-flex items-center gap-0.5' aria-label={`Rated ${numericRating} out of 5`}>
        {[1, 2, 3, 4, 5].map((s) => {
          const isFull = numericRating >= s
          const isHalf = !isFull && numericRating >= s - 0.5
          return (
            <span key={s} className={`relative inline-block ${starSize}`}>
              <svg viewBox='0 0 20 20' className={`${starSize} text-ink-200 fill-current`} aria-hidden='true'>
                <path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z' />
              </svg>
              {(isFull || isHalf) && (
                <span
                  className='absolute inset-0 overflow-hidden'
                  style={{ width: isFull ? '100%' : '50%' }}
                >
                  <svg viewBox='0 0 20 20' className={`${starSize} text-amber-500 fill-current`} aria-hidden='true'>
                    <path d='M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z' />
                  </svg>
                </span>
              )}
            </span>
          )
        })}
      </div>
      {showValue && numericRating > 0 && (
        <span className={`font-medium text-ink-600 tabular-nums ${size === 'md' ? 'text-sm' : 'text-xs'}`}>
          {numericRating.toFixed(1)}
        </span>
      )}
    </div>
  )
}

export default StarRating
