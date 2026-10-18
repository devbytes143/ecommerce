import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import {addToCart as addProductToCart, getCart, updateCartItem, removeCartItem, clearCart,} from '../services/cartService'

const CartContext = createContext()

function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(false)
  const loadCart = async () => {
    if (!isAuthenticated) {
      setCartItems([])
      return
    }
    try {
      setLoading(true)
      const cart = await getCart()
      const items = cart.items.map((item) => ({
        id: item.productId,
        name: item.productName,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.subtotal,
      }))
      setCartItems(items)
    } catch (error) {
      console.error('Unable to load cart:', error)
      setCartItems([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCart()
  }, [isAuthenticated])

  const addToCart = async (product, quantity) => {
    try {
      await addProductToCart(product.id, quantity)
      await loadCart()
      return true
    } catch (error) {
      console.error('Unable to add product to cart:', error)
      return false
    }
  }

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) { return }
    try {
      await updateCartItem(productId, quantity)
      await loadCart()
    } catch (error) {
      console.error('Unable to update cart item:', error)
    }
  }

  const removeFromCart = async (productId) => {
    try {
      await removeCartItem(productId)
      await loadCart()
    } catch (error) {
      console.error('Unable to remove cart item:', error)
    }
  }

  const clearCartItems = async () => {
    try {
      await clearCart()
      setCartItems([])
    } catch (error) {
      console.error('Unable to clear cart:', error)
    }
  }

  return (
    <CartContext.Provider value={{addToCart, loadCart, updateQuantity, removeFromCart, clearCart: clearCartItems, cartItems, loading}}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}

export default CartProvider