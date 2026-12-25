import React, { useEffect, useRef, useState } from 'react'
import bannerElectronics from '../assets/banner-electronics.jpg'
import bannerFashion from '../assets/banner-fashion.jpg'
import bannerEssentials from '../assets/banner-essentials.jpg'

const slides = [
  {
    id: 1,
    image: bannerElectronics,
    dark: true,
    badge: 'Trending Tech',
    title: 'Upgrade Your Everyday Tech',
    subtitle: 'Headphones, watches, speakers and more at great prices.',
    cta: 'Shop Now',
    href: '#products',
  },
  {
    id: 2,
    image: bannerFashion,
    dark: false,
    badge: 'New Arrivals',
    title: 'Fresh Style & Accessories',
    subtitle: 'Eyewear, leather goods, knitwear and everyday essentials.',
    cta: 'Explore Collection',
    href: '#products',
  },
  {
    id: 3,
    image: bannerEssentials,
    dark: false,
    badge: 'Everyday Favorites',
    title: 'Smart Desk & Home Picks',
    subtitle: 'Clean, practical products designed to brighten your workspace.',
    cta: 'Browse Products',
    href: '#products',
  },
]

const HeroCarousel = () => {
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const touchStartX = useRef(null)

  const total = slides.length
  const activeSlide = slides[current]

  const goTo = (index) => {
    setCurrent((index + total) % total)
  }

  const next = () => goTo(current + 1)
  const prev = () => goTo(current - 1)

  useEffect(() => {
    if (isPaused) return undefined
    const timer = window.setInterval(() => {
      setCurrent((prevIndex) => (prevIndex + 1) % total)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [isPaused, total])

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const delta = touchStartX.current - e.changedTouches[0].clientX
    if (delta > 50) next()
    else if (delta < -50) prev()
    touchStartX.current = null
  }

  return (
    <div
      className='relative w-full mt-4 h-56 sm:h-72 md:h-80 lg:h-96 rounded-xl overflow-hidden shadow-md bg-slate-900 select-none group'
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role='region'
      aria-roledescription='carousel'
      aria-label='ShopSphere featured banners'
    >
      {/* Slides track */}
      <div
        className='flex h-full transition-transform duration-700 ease-out'
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className='relative w-full h-full shrink-0'
            aria-hidden={index !== current}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className='w-full h-full object-cover object-center sm:object-right'
            />
            {/* Contrast scrim tuned per slide */}
            <div
              className={
                slide.dark
                  ? 'absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent sm:from-black/80 sm:via-black/40 sm:to-transparent'
                  : 'absolute inset-0 bg-gradient-to-r from-white/92 via-white/70 to-transparent sm:from-white/85 sm:via-white/45 sm:to-transparent'
              }
            />

            <div className='absolute inset-0 flex items-center'>
              <div className='px-6 sm:px-14 md:px-16 max-w-md sm:max-w-lg'>
                <span
                  className={`inline-block rounded-full text-[11px] sm:text-xs font-semibold px-3 py-1 mb-2.5 sm:mb-3 ${
                    slide.dark
                      ? 'bg-orange-600/25 text-orange-300 border border-orange-400/30'
                      : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  {slide.badge}
                </span>
                <h2
                  className={`text-xl sm:text-3xl md:text-4xl font-bold leading-tight ${
                    slide.dark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {slide.title}
                </h2>
                <p
                  className={`text-xs sm:text-sm md:text-base mt-2 mb-4 sm:mb-5 line-clamp-2 ${
                    slide.dark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  {slide.subtitle}
                </p>
                <a
                  href={slide.href}
                  className='inline-block rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-semibold px-4 sm:px-6 py-2 sm:py-2.5 shadow-sm transition-colors'
                >
                  {slide.cta} →
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Prev / Next Arrows (desktop/tablet; mobile uses touch swipe & dots) */}
      <button
        type='button'
        onClick={prev}
        aria-label='Previous slide'
        className='hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow-md items-center justify-center text-xl font-bold transition-all opacity-0 group-hover:opacity-100 focus:opacity-100'
      >
        ‹
      </button>
      <button
        type='button'
        onClick={next}
        aria-label='Next slide'
        className='hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow-md items-center justify-center text-xl font-bold transition-all opacity-0 group-hover:opacity-100 focus:opacity-100'
      >
        ›
      </button>

      {/* Dot indicators */}
      <div className='absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2'>
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type='button'
            onClick={() => goTo(index)}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === current ? 'true' : 'false'}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              index === current
                ? 'w-7 bg-orange-600'
                : activeSlide.dark
                  ? 'w-2.5 bg-white/50 hover:bg-white/85'
                  : 'w-2.5 bg-slate-800/35 hover:bg-slate-800/65'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export default HeroCarousel
