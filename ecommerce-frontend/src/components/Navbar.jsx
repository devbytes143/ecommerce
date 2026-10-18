import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

function Navbar() {

    const { cartItems } = useCart()
    const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0)

    const {
        user,
        isAuthenticated,
        logout,
    } = useAuth()

    const isAdmin = String(user?.role ?? '').toUpperCase() === 'ADMIN'

    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="logo">
                    SHOPX
                </Link>

                <div className="nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/products">Products</Link>
                    <Link to="/categories">Categories</Link>
                    <Link to="/collections">Collections</Link>
                </div>

                <div className="nav-actions">
                    <button className="icon-button">♡</button>
                    <Link to="/cart" className="cart-icon-button">
                        <span className="cart-icon">
                            🛒
                        </span>

                        {cartItemCount > 0 && (
                            <span className="cart-count">
                                {cartItemCount}
                            </span>)
                        }
                    </Link>
                    {!isAuthenticated ? (
                        <Link to="/login" className="login-button">Login</Link>
                    ) : (
                        <div className="user-menu">
                            <button className="user-menu-button"
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                            >
                                <span>Hi, {user?.lastName}</span>
                                <span className="user-menu-arrow">▾</span>
                            </button>

                            {isUserMenuOpen && (
                                <div className="user-dropdown">
                                    <div className="user-dropdown-header">
                                        <p className="user-dropdown-name">
                                            {user?.lastName} {user?.firstName}
                                        </p>
                                        <p className="user-dropdown-email">
                                            {user?.email}
                                        </p>
                                    </div>

                                    <div className="user-dropdown-divider" />

                                    {isAdmin && (
                                        <Link to="/admin" onClick={() => setIsUserMenuOpen(false)}>
                                            Admin Dashboard
                                        </Link>
                                    )}

                                    <Link to="/profile"
                                        onClick={() => setIsUserMenuOpen(false)}
                                    >
                                        My Profile
                                    </Link>

                                    <Link to="/orders"
                                        onClick={() => setIsUserMenuOpen(false)}
                                    >
                                        My Orders
                                    </Link>

                                    <div className="user-dropdown-divider" />

                                    <button className="dropdown-logout"
                                        onClick={() => {logout()
                                            setIsUserMenuOpen(false)}}
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}

                        </div>
                    )}
                </div>
            </div>
        </nav>
    )
}

export default Navbar