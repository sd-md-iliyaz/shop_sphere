import React, { createContext, useState } from 'react'

const CartContext = createContext()
const CartProvider = ({children}) => {
    const [cart,setCart]=useState(() => {
        try {
          return JSON.parse(localStorage.getItem('cart')) || []
        } catch (error) {
          return []
        }
    })
    
  return (
    <>
      <CartContext.Provider value={{cart , setCart}}>
        {children}
      </CartContext.Provider>
    </>
  )
}

export default CartProvider
export { CartContext}