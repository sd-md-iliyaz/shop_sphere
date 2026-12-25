import React, { useState } from 'react'
import Header from './Header'
import { CartContext } from '../Context/CartProvider'
import { useContext } from 'react'
import security from '../assets/security.png'
import payment from '../assets/payment.png'
import axiosInstance from '../../axiosInstance'
import { useNavigate } from 'react-router-dom'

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
    <>
        <Header />

        <div className="mx-14 min-h-screen">
            <h1 className="text-3xl font-bold my-3">Checkout</h1>
            <p>Please fill in your details and place your order</p>

            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 p-10">

                    {/* LEFT SIDE - CUSTOMER DETAILS */}
                    <div>
                        <h2 className="text-2xl font-bold mb-6">
                            Delivery Information
                        </h2>

                        <div className="grid grid-cols-2 gap-5">

                            <div>
                                Full Name:
                                <input
                                    type="text"
                                    name="full_name"
                                    value={formData.full_name}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter full name"
                                    className="w-full mb-4 shadow-lg h-10 rounded p-3 bg-slate-100"
                                />
                            </div>

                            <div>
                                Email Address:
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter email"
                                    className="w-full mb-4 shadow-lg h-10 rounded p-3 bg-slate-100"
                                />
                            </div>

                            <div>
                                Phone Number:
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter phone"
                                    className="w-full mb-4 shadow-lg h-10 rounded p-3 bg-slate-100"
                                />
                            </div>

                            <div>
                                City:
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter city"
                                    className="w-full mb-4 shadow-lg h-10 rounded p-3 bg-slate-100"
                                />
                            </div>

                            <div className="col-span-2">
                                Delivery Address:
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter delivery address"
                                    className="w-full mb-4 shadow-lg h-10 rounded p-3 bg-slate-100"
                                />
                            </div>

                            <div>
                                Pin Code:
                                <input
                                    type="text"
                                    name="pincode"
                                    value={formData.pincode}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter pin code"
                                    className="w-full mb-4 shadow-lg h-10 rounded p-3 bg-slate-100"
                                />
                            </div>
                        </div>

                        <h2 className="text-2xl font-bold my-6">
                            Payment Method
                        </h2>

                        <div className="space-y-4">

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="payment_method"
                                    value="cod"
                                    checked={formData.payment_method === 'cod'}
                                    onChange={handleChange}
                                    required
                                />

                                <img src={payment} className="h-12 w-12 p-2" />

                                <span>
                                    <b>Cash on Delivery</b>
                                    <br />
                                    <small>Pay when you receive your order</small>
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="payment_method"
                                    value="online"
                                    checked={formData.payment_method === 'online'}
                                    onChange={handleChange}
                                />

                                <img src={payment} className="h-12 w-12 p-2" />

                                <span>
                                    <b>Online Payment</b>
                                    <br />
                                    <small>Pay securely using UPI, cards, etc.</small>
                                </span>
                            </label>

                        </div>
                    </div>


                    {/* RIGHT SIDE - ORDER SUMMARY */}
                    <div className="bg-slate-50 shadow-lg rounded-xl p-8 h-fit">

                        <h2 className="text-2xl font-bold mb-6">
                            Order Summary
                        </h2>

                        {cart.map(c => (
                            <div key={c.id}
                                className="flex items-center justify-between border-b py-4">

                                <div className="flex items-center gap-3">
                                    <img
                                        src={c.p_image}
                                        className="h-16 w-16 object-contain"
                                    />

                                    <div>
                                        <p className="font-bold">{c.p_name}</p>
                                        <small>Qty: {c.quantity}</small>
                                    </div>
                                </div>

                                <p className="font-bold">
                                    ₹{c.p_price * c.quantity}
                                </p>
                            </div>
                        ))}

                        <div className="space-y-3 mt-6">

                            <div className="flex justify-between">
                                <p>Subtotal ({totalQuantity} items)</p>
                                <p>₹{totalCost}</p>
                            </div>

                            <div className="flex justify-between">
                                <p>Delivery Charges</p>
                                <p className="text-green-600">Free</p>
                            </div>

                            <hr />

                            <div className="flex justify-between text-xl font-bold">
                                <p>Total Amount</p>
                                <p>₹{totalCost}</p>
                            </div>

                        </div>

                        <div className="flex items-center mt-6">
                            <img src={security} className="w-10 h-10 mr-3" />

                            <p className="text-green-600">
                                <b>Secure Checkout</b>
                                <br />
                                <small>Your data is safe and encrypted</small>
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={cart.length === 0 || isSubmitting}
                            className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold mt-6 rounded-lg disabled:opacity-50"
                        >
                            {isSubmitting ? 'Processing...' : formData.payment_method === 'online' ? 'Pay Now' : 'Place Order'}
                        </button>

                    </div>

                </div>
            </form>
        </div>
    </>
)

}

export default Checkout
