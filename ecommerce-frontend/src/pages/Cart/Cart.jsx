import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

function Cart() {

  const { cartItems, updateQuantity, removeFromCart, clearCart, } = useCart()

  const subtotal = cartItems.reduce(
      (total, item) =>
          total + item.price * item.quantity,
      0
  )

  return (
    <main className="cart-page">

      <div className="cart-container">

        <div className="cart-header">
          <div>
            <p className="section-eyebrow">SHOPPING CART</p>
            <h1>Your Cart</h1>
          </div>
          {cartItems.length>0 && (
              <button className="clear-cart-button"
                  onClick={() => {
                    const confirmed = window.confirm(
                        'Are you sure you want to clear your cart?'
                    )

                    if (confirmed) {
                      clearCart()
                    }
                  }}
                >
                Clear Cart
              </button>)
          }
        </div>

        {cartItems.length === 0 ? (
          <div className="cart-empty">
            <h2>
              Your cart is empty
            </h2>

            <p>
              Discover something you'll love.
            </p>

            <Link
              to="/products"
              className="cart-shop-button"
            >
              Continue Shopping
            </Link>

          </div>

        ) : (

          <div className="cart-content">

            <div className="cart-items">

              {cartItems.map((item) => (

                <div className="cart-item" key={item.id}>

                  <div className="cart-item-image">
                    <span>
                      {/*{item.brand}*/}
                      BRAND
                    </span>
                  </div>

                  <div className="cart-item-info">

                    <p className="cart-item-brand">
                      {/*{item.brand}*/}
                      BRAND
                    </p>

                    <h2>
                      {item.name}
                    </h2>

                    <p className="cart-item-price">
                      ₹{item.price.toLocaleString('en-IN')}
                    </p>

                    <div className="cart-item-quantity">

                      <button
                          onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                          }
                        >
                        −
                      </button>

                      <span>
                        {item.quantity}
                      </span>

                      <button
                          onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                          }
                        >
                        +
                      </button>

                    </div>

                    <button className="remove-cart-item" onClick={() => removeFromCart(item.id)}>
                      Remove
                    </button>

                  </div>

                </div>

              ))}
            </div>

            <aside className="cart-summary">
              <h2>
                Order Summary
              </h2>

              <div className="cart-summary-row">

                <span>
                  Subtotal
                </span>

                <span>
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>

              </div>

              <div className="cart-summary-divider" />

              <div className="cart-summary-total">

                <span>
                  Total
                </span>

                <span>
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>

              </div>

              <div className="cart-summary-checkout-divider" />

              <Link to="/checkout"
                  className="checkout-button"
                >
                Proceed to Checkout
              </Link>

            </aside>

          </div>

        )}

      </div>

    </main>
  )
}

export default Cart