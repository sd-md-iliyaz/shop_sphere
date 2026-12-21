import React, { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import { CartContext } from '../Context/CartProvider'
import axiosInstance from '../../axiosInstance'
import { formatPrice } from './ProductCard'
import {
  ArrowLeftIcon,
  BagIcon,
  BanknoteIcon,
  CheckIcon,
  ChevronRightIcon,
  CreditCardIcon,
  LockIcon,
  ShieldCheckIcon,
  TruckIcon,
} from './Icons'

const Checkout = () => {
    const {cart, setCart} = useContext(CartContext)
    const navigate = useNavigate()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const totalQuantity=cart.reduce((a,b) => {return a+b.quantity},0)
    const totalCost=cart.reduce((a,b) => {return a+(b.p_price*b.quantity)},0)
    const [formData,setFormData]=useState({
        full_name:'',
        email:'',
        phone:'',
        address:'',
        city:'',
        pincode:'',
        payment_method:'',
        

    })
    
    const handleChange=(e) => {
        const { name ,value}=e.target 
        setFormData({
            ...formData,[name]:value
        })
    }
    const clearCart = () => {
        setCart([])
        localStorage.removeItem('cart')
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (cart.length === 0 || isSubmitting) return

        const orderData = {
            ...formData,
            items: cart.map(c => ({
                product: c.id,
                quantity: c.quantity,
            }))
        }

        setIsSubmitting(true)
        try {
            if (formData.payment_method === 'online') {
                if (!window.Razorpay) {
                    alert("Razorpay Checkout script failed to load. Please refresh and try again.")
                    setIsSubmitting(false)
                    return
                }

                const response = await axiosInstance.post('create-razorpay-order/', orderData)
                const { razorpay_order_id, razorpay_key, amount, currency, order_id } = response.data

                const options = {
                    key: razorpay_key,
                    amount,
                    currency,
                    name: 'ShopSphere',
                    description: `Order #${order_id}`,
                    order_id: razorpay_order_id,
                    prefill: {
                        name: formData.full_name,
                        email: formData.email,
                        contact: formData.phone,
                    },
                    theme: {
                        color: '#3b82f6',
                    },
                    handler: async function (rzpResponse) {
                        try {
                            const verifyRes = await axiosInstance.post('verify-razorpay-payment/', {
                                razorpay_order_id: rzpResponse.razorpay_order_id,
                                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                                razorpay_signature: rzpResponse.razorpay_signature,
                            })
                            alert(verifyRes.data.message)
                            clearCart()
                            navigate('/')
                        } catch (verifyError) {
                            console.error("Verification error:", verifyError)
                            alert(verifyError.response?.data?.error || "Payment verification failed")
                        } finally {
                            setIsSubmitting(false)
                        }
                    },
                    modal: {
                        ondismiss: function () {
                            setIsSubmitting(false)
                        }
                    }
                }

                const rzp = new window.Razorpay(options)
                rzp.on('payment.failed', function (failResponse) {
                    console.error("Payment failed:", failResponse.error)
                    alert(failResponse.error?.description || "Payment failed. Please try again.")
                    setIsSubmitting(false)
                })
                rzp.open()
                return
            }

            const response = await axiosInstance.post('orders/place/', orderData)
            alert(response.data.message)
            clearCart()
            setIsSubmitting(false)
            navigate('/')
        }
        catch (error) {
            console.log("Full error:", error);
            const message =
                error.response?.data?.details ||
                error.response?.data?.error ||
                error.response?.data?.detail ||
                "Order failed"
            alert(message);
            setIsSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen flex flex-col bg-surface-muted/50">
            <Header />

            <main className="flex-1 container-page py-8 sm:py-12">
                {/* Breadcrumb / Step indicator */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div>
                        <nav aria-label="Checkout steps" className="flex items-center gap-2 text-xs font-medium text-ink-500 mb-3">
                            <Link to="/cart" className="hover:text-ink-900 transition-colors">
                                Cart
                            </Link>
                            <ChevronRightIcon className="w-3.5 h-3.5 text-ink-300" />
                            <span className="text-ink-900 font-semibold">Checkout</span>
                            <ChevronRightIcon className="w-3.5 h-3.5 text-ink-300" />
                            <span className="text-ink-400">Confirmation</span>
                        </nav>
                        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink-900">
                            Checkout
                        </h1>
                        <p className="text-sm text-ink-500 mt-1">
                            Complete your delivery details and choose your preferred payment method.
                        </p>
                    </div>

                    <Link
                        to="/cart"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900 transition-colors"
                    >
                        <ArrowLeftIcon className="w-4 h-4" />
                        Back to Cart
                    </Link>
                </div>

                {cart.length === 0 ? (
                    <div className="rounded-[28px] bg-white border border-ink-200/80 shadow-subtle p-12 text-center max-w-lg mx-auto my-8">
                        <div className="h-14 w-14 rounded-2xl bg-surface-muted flex items-center justify-center mx-auto mb-4 text-ink-400">
                            <BagIcon className="w-6 h-6" />
                        </div>
                        <h2 className="font-display text-xl font-bold text-ink-900 mb-2">
                            Your cart is empty
                        </h2>
                        <p className="text-sm text-ink-500 mb-6">
                            Add items to your bag before checking out.
                        </p>
                        <Link to="/" className="btn-primary">
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="animate-fade-up">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                            {/* LEFT SIDE - DELIVERY & PAYMENT */}
                            <div className="lg:col-span-7 space-y-6">

                                {/* Delivery Information Card */}
                                <section className="rounded-3xl bg-white border border-ink-200/80 shadow-subtle p-6 sm:p-8">
                                    <div className="flex items-center gap-3 pb-5 mb-6 border-b border-ink-100">
                                        <span className="h-8 w-8 rounded-full bg-ink-900 text-white text-xs font-bold inline-flex items-center justify-center">
                                            1
                                        </span>
                                        <div>
                                            <h2 className="font-display text-lg sm:text-xl font-bold text-ink-900">
                                                Delivery Information
                                            </h2>
                                            <p className="text-xs text-ink-500">Where should we deliver your order?</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                                        <div>
                                            <label htmlFor="full_name" className="block text-xs font-semibold text-ink-700 mb-1.5">
                                                Full Name <span className="text-brand-600">*</span>
                                            </label>
                                            <input
                                                id="full_name"
                                                type="text"
                                                name="full_name"
                                                value={formData.full_name}
                                                onChange={handleChange}
                                                required
                                                placeholder="Enter full name"
                                                className="input-field"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="email" className="block text-xs font-semibold text-ink-700 mb-1.5">
                                                Email Address <span className="text-brand-600">*</span>
                                            </label>
                                            <input
                                                id="email"
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                onChange={handleChange}
                                                required
                                                placeholder="you@example.com"
                                                className="input-field"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="phone" className="block text-xs font-semibold text-ink-700 mb-1.5">
                                                Phone Number <span className="text-brand-600">*</span>
                                            </label>
                                            <input
                                                id="phone"
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                required
                                                placeholder="Enter phone number"
                                                className="input-field"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="city" className="block text-xs font-semibold text-ink-700 mb-1.5">
                                                City <span className="text-brand-600">*</span>
                                            </label>
                                            <input
                                                id="city"
                                                type="text"
                                                name="city"
                                                value={formData.city}
                                                onChange={handleChange}
                                                required
                                                placeholder="Enter city"
                                                className="input-field"
                                            />
                                        </div>

                                        <div className="sm:col-span-2">
                                            <label htmlFor="address" className="block text-xs font-semibold text-ink-700 mb-1.5">
                                                Delivery Address <span className="text-brand-600">*</span>
                                            </label>
                                            <input
                                                id="address"
                                                type="text"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleChange}
                                                required
                                                placeholder="House no., street, landmark"
                                                className="input-field"
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="pincode" className="block text-xs font-semibold text-ink-700 mb-1.5">
                                                Pin Code <span className="text-brand-600">*</span>
                                            </label>
                                            <input
                                                id="pincode"
                                                type="text"
                                                name="pincode"
                                                value={formData.pincode}
                                                onChange={handleChange}
                                                required
                                                placeholder="Enter pin code"
                                                className="input-field"
                                            />
                                        </div>
                                    </div>
                                </section>

                                {/* Payment Method Card */}
                                <section className="rounded-3xl bg-white border border-ink-200/80 shadow-subtle p-6 sm:p-8">
                                    <div className="flex items-center gap-3 pb-5 mb-6 border-b border-ink-100">
                                        <span className="h-8 w-8 rounded-full bg-ink-900 text-white text-xs font-bold inline-flex items-center justify-center">
                                            2
                                        </span>
                                        <div>
                                            <h2 className="font-display text-lg sm:text-xl font-bold text-ink-900">
                                                Payment Method
                                            </h2>
                                            <p className="text-xs text-ink-500">Select how you would like to pay</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* COD Option */}
                                        <label
                                            className={`relative flex items-start gap-3.5 rounded-2xl border-2 p-4 sm:p-5 cursor-pointer transition-all duration-150 ${
                                                formData.payment_method === 'cod'
                                                    ? 'border-ink-900 bg-surface-muted shadow-subtle'
                                                    : 'border-ink-200 bg-white hover:border-ink-300'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value="cod"
                                                checked={formData.payment_method === 'cod'}
                                                onChange={handleChange}
                                                required
                                                className="sr-only"
                                            />
                                            <div
                                                className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                                    formData.payment_method === 'cod'
                                                        ? 'bg-ink-900 text-white'
                                                        : 'bg-surface-muted text-ink-600'
                                                }`}
                                            >
                                                <BanknoteIcon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-display text-sm font-bold text-ink-900">
                                                        Cash on Delivery
                                                    </span>
                                                    <span
                                                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                                            formData.payment_method === 'cod'
                                                                ? 'border-ink-900 bg-ink-900 text-white'
                                                                : 'border-ink-300'
                                                        }`}
                                                    >
                                                        {formData.payment_method === 'cod' && (
                                                            <CheckIcon className="w-3 h-3" />
                                                        )}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-ink-500 mt-1">
                                                    Pay when you receive your order
                                                </p>
                                            </div>
                                        </label>

                                        {/* Online Payment Option */}
                                        <label
                                            className={`relative flex items-start gap-3.5 rounded-2xl border-2 p-4 sm:p-5 cursor-pointer transition-all duration-150 ${
                                                formData.payment_method === 'online'
                                                    ? 'border-ink-900 bg-surface-muted shadow-subtle'
                                                    : 'border-ink-200 bg-white hover:border-ink-300'
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="payment_method"
                                                value="online"
                                                checked={formData.payment_method === 'online'}
                                                onChange={handleChange}
                                                className="sr-only"
                                            />
                                            <div
                                                className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                                    formData.payment_method === 'online'
                                                        ? 'bg-ink-900 text-white'
                                                        : 'bg-surface-muted text-ink-600'
                                                }`}
                                            >
                                                <CreditCardIcon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-display text-sm font-bold text-ink-900">
                                                        Online Payment
                                                    </span>
                                                    <span
                                                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                                            formData.payment_method === 'online'
                                                                ? 'border-ink-900 bg-ink-900 text-white'
                                                                : 'border-ink-300'
                                                        }`}
                                                    >
                                                        {formData.payment_method === 'online' && (
                                                            <CheckIcon className="w-3 h-3" />
                                                        )}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-ink-500 mt-1">
                                                    Pay securely via Razorpay (UPI, cards, etc.)
                                                </p>
                                            </div>
                                        </label>
                                    </div>
                                </section>
                            </div>

                            {/* RIGHT SIDE - ORDER SUMMARY */}
                            <aside className="lg:col-span-5 lg:sticky lg:top-28">
                                <div className="rounded-3xl bg-white border border-ink-200/80 shadow-card p-6 sm:p-8">
                                    <div className="flex items-center justify-between pb-4 mb-5 border-b border-ink-100">
                                        <h2 className="font-display text-xl font-bold text-ink-900">
                                            Order Summary
                                        </h2>
                                        <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-ink-600 tabular-nums">
                                            {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
                                        </span>
                                    </div>

                                    {/* Items list */}
                                    <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1">
                                        {cart.map(c => (
                                            <div key={c.id} className="flex items-center gap-3.5 pb-4 border-b border-ink-100 last:border-b-0 last:pb-0">
                                                <div className="relative h-16 w-16 rounded-xl bg-surface-muted border border-ink-200/70 p-2 shrink-0">
                                                    <img
                                                        src={c.p_image}
                                                        alt={c.p_name}
                                                        className="w-full h-full object-contain mix-blend-multiply"
                                                    />
                                                    <span className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] px-1 rounded-full bg-ink-900 text-white text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
                                                        {c.quantity}
                                                    </span>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-semibold text-ink-900 line-clamp-1">
                                                        {c.p_name}
                                                    </p>
                                                    <p className="text-xs text-ink-500 mt-0.5 tabular-nums">
                                                        ₹{formatPrice(c.p_price)} × {c.quantity}
                                                    </p>
                                                </div>

                                                <p className="text-sm font-bold text-ink-900 tabular-nums whitespace-nowrap">
                                                    ₹{formatPrice(c.p_price * c.quantity)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Totals */}
                                    <div className="mt-6 pt-5 border-t border-ink-200/80 space-y-3 text-sm">
                                        <div className="flex justify-between text-ink-600">
                                            <span>Subtotal ({totalQuantity} items)</span>
                                            <span className="font-semibold text-ink-900 tabular-nums">
                                                ₹{formatPrice(totalCost)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between text-ink-600">
                                            <span>Delivery Charges</span>
                                            <span className="font-semibold text-emerald-600">Free</span>
                                        </div>

                                        <div className="pt-4 border-t border-ink-200/80 flex items-baseline justify-between">
                                            <span className="font-display text-base font-bold text-ink-900">
                                                Total Amount
                                            </span>
                                            <span className="font-display text-2xl font-extrabold text-ink-900 tabular-nums">
                                                ₹{formatPrice(totalCost)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Security callout */}
                                    <div className="mt-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 px-4 py-3 flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-xl bg-white border border-emerald-200/70 flex items-center justify-center shrink-0 text-emerald-600">
                                            <ShieldCheckIcon className="w-5 h-5" />
                                        </div>
                                        <div className="text-xs leading-snug">
                                            <p className="font-bold text-emerald-900">Secure Checkout</p>
                                            <p className="text-emerald-700">Your order and payment details are protected.</p>
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={cart.length === 0 || isSubmitting}
                                        className="btn-brand w-full py-3.5 mt-6 text-[15px] shadow-lg shadow-brand-600/20"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                                Processing...
                                            </>
                                        ) : formData.payment_method === 'online' ? (
                                            <>
                                                <LockIcon className="w-4 h-4" />
                                                Pay Now · ₹{formatPrice(totalCost)}
                                            </>
                                        ) : (
                                            <>
                                                <TruckIcon className="w-4 h-4" />
                                                Place Order
                                            </>
                                        )}
                                    </button>
                                </div>
                            </aside>

                        </div>
                    </form>
                )}
            </main>

            <Footer />
        </div>
    )
}

export default Checkout
