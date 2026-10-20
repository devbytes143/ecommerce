
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

function ProductCard({ product }) {
    const { addToCart } = useCart()
    const [addingToCart, setAddingToCart] = useState(false)

    const handleAddToCart = async () => {
        if (addingToCart) return

        setAddingToCart(true)

        try {
            await addToCart(product, 1)
            // const success = await addToCart(product, 1)
            //
            // if (success) {
            //     alert('Product added to cart successfully!')
            // } else {
            //     alert('Unable to add product to cart. Please try again.')
            // }
        } finally {
            setAddingToCart(false)
        }
    }

    return (
        <article className="product-card">
            <div className="product-image">
                <Link
                    to={`/products/${product.id}`}
                    className="product-image-link"
                >
                    {product.primaryImageUrl ? (
                        <img
                            src={product.primaryImageUrl}
                            alt={product.name}
                            className="product-card-image"
                        />) : (
                            <span className="product-image-text">{product.brand}</span>
                    )}
                </Link>

                <button
                    type="button"
                    className="wishlist-button"
                    aria-label={`Add ${product.name} to wishlist`}
                >
                    ♡
                </button>
            </div>

            <div className="product-info">
                <p className="product-brand">
                    {product.brand}
                </p>

                <Link
                    to={`/products/${product.id}`}
                    className="product-name-link"
                >
                    <h3 className="product-name">
                        {product.name}
                    </h3>
                </Link>

                <p className="product-description">
                    {product.description}
                </p>

                <div className="product-bottom">
                    <p className="product-price">
                        ₹{Number(product.price ?? 0).toLocaleString('en-IN')}
                    </p>

                    <button
                        type="button"
                        className="add-cart-button"
                        onClick={handleAddToCart}
                        disabled={addingToCart}
                    >
                        {addingToCart ? 'Adding...' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        </article>
    )
}

export default ProductCard