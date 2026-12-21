import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import StarRating from './StarRating'
import { BagIcon, CheckIcon } from './Icons'

export const formatPrice = (value) => {
  const num = Number(value)
  if (Number.isNaN(num)) return value
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: num % 1 === 0 ? 0 : 2,
  }).format(num)
}

const ProductCard = ({ product, onAddToCart, badge }) => {
  const [justAdded, setJustAdded] = useState(false)

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    onAddToCart(product)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  return (
    <article className='group relative flex flex-col rounded-2xl bg-white border border-ink-200/80 overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover hover:border-ink-300/80'>
      <Link to={`/product/${product.id}`} className='flex flex-col flex-1'>
        {/* Image Stage */}
        <div className='relative aspect-[4/4] w-full bg-surface-muted p-6 flex items-center justify-center overflow-hidden'>
          {badge && (
            <span className='absolute top-3 left-3 z-10 inline-flex items-center rounded-full bg-white/95 backdrop-blur-sm border border-ink-200/70 px-2.5 py-1 text-[11px] font-semibold text-ink-800 shadow-subtle'>
              {badge}
            </span>
          )}
          <img
            src={product.p_image}
            alt={product.p_name}
            loading='lazy'
            className='w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-105 mix-blend-multiply'
          />
        </div>

        {/* Details */}
        <div className='flex flex-col flex-1 p-4 sm:p-5'>
          <div className='mb-2 min-h-[18px]'>
            {product.rating !== undefined && product.rating !== null && Number(product.rating) > 0 && (
              <StarRating rating={product.rating} size='sm' />
            )}
          </div>

          <h3 className='font-display text-[15px] font-semibold text-ink-900 leading-snug line-clamp-2 group-hover:text-brand-600 transition-colors'>
            {product.p_name}
          </h3>

          <div className='mt-auto pt-3 flex items-baseline justify-between gap-2'>
            <p className='text-lg font-bold text-ink-900 tabular-nums tracking-tight'>
              ₹{formatPrice(product.p_price)}
            </p>
            {typeof product.stock === 'number' && product.stock > 0 && product.stock <= 5 && (
              <span className='text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full'>
                Only {product.stock} left
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Action Footer */}
      <div className='px-4 sm:px-5 pb-4 sm:pb-5'>
        <button
          type='button'
          onClick={handleAdd}
          disabled={product.stock === 0}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 px-4 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${
            justAdded
              ? 'bg-emerald-600 text-white border border-emerald-600'
              : 'bg-ink-900 text-white border border-ink-900 hover:bg-brand-600 hover:border-brand-600'
          }`}
        >
          {product.stock === 0 ? (
            'Out of Stock'
          ) : justAdded ? (
            <>
              <CheckIcon className='w-4 h-4' />
              <span>Added to Bag</span>
            </>
          ) : (
            <>
              <BagIcon className='w-4 h-4' />
              <span>Add to Cart</span>
            </>
          )}
        </button>
      </div>
    </article>
  )
}

export default ProductCard
