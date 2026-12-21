import React, { createContext, useCallback, useContext, useState } from 'react'
import { AlertCircleIcon, CheckCircleIcon, XIcon } from '../Components/Icons'

const ToastContext = createContext({
  showToast: () => {},
})

let nextToastId = 1

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    const id = nextToastId++
    setToasts((prev) => [...prev.slice(-2), { id, message, type }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 2800)
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className='fixed bottom-5 right-4 sm:right-6 z-50 flex flex-col gap-2.5 pointer-events-none max-w-[calc(100vw-2rem)]'
        aria-live='polite'
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role='status'
            className='pointer-events-auto animate-slide-up flex items-center gap-3 rounded-2xl bg-ink-900 text-white px-4 py-3 text-sm font-medium shadow-toast border border-white/10 min-w-[240px]'
          >
            {toast.type === 'error' ? (
              <AlertCircleIcon className='w-4 h-4 text-rose-400 shrink-0' />
            ) : (
              <CheckCircleIcon className='w-4 h-4 text-emerald-400 shrink-0' />
            )}
            <span className='flex-1 leading-snug'>{toast.message}</span>
            <button
              type='button'
              onClick={() => removeToast(toast.id)}
              aria-label='Dismiss notification'
              className='text-ink-400 hover:text-white transition-colors p-0.5'
            >
              <XIcon className='w-3.5 h-3.5' />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
export default ToastProvider
