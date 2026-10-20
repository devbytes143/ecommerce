import { useEffect, useState } from 'react'
import {Link, useParams} from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { getProductById } from '../../services/productService'

function ProductDetails() {
    const { id } = useParams()
    const [product, setProduct] = useState(null)
    const [quantity, setQuantity] = useState(1)
    const [selectedImage, setSelectedImage] = useState('')

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const { addToCart } = useCart()
    const [addingToCart, setAddingToCart] = useState(false)

    useEffect(() => {
        const loadProduct = async () => {
            try {
                const response = await getProductById(id)
                setProduct(response)
                setSelectedImage(
                    response.primaryImageUrl || ''
                )
            } catch (error) {
                console.error(error)

                if (error.response?.status === 404) {
                    setError('Product not found.')
                } else {
                    setError('Unable to load product.')
                }
            } finally {
                setLoading(false)
            }
        }

        loadProduct()
    }, [id])

    const handleAddToCart = async () => {

        setAddingToCart(true)

        await addToCart(product, quantity)

        // const success = await addToCart(product, quantity)

        setAddingToCart(false)

        // if (success) {
        //     alert('Product added to cart')
        // } else {
        //     alert('Unable to add product to cart')
        // }
    }

    if (loading) {
        return (<p>Loading product...</p>)
    }

    if (error) {
        return (
            <main className="product-error-page">
                <div className="product-error-container">
                    <h1>{error}</h1>

                    <p>
                        The product you're looking for doesn't exist
                        or is no longer available.
                    </p>

                    <Link to="/products"
                        className="back-to-products-button"
                        >
                        Back to Products
                    </Link>
                </div>
            </main>
        )
    }

    if (!product) {

        return (
            <p>
                Product not found.
            </p>
        )
    }

    return (
        <main className="product-details-page">

            <div className="product-details-container">

                <div className="product-details-gallery">

                    <div className="product-details-image">
                        {selectedImage ? (
                            <img
                                src={selectedImage}
                                alt={product.name}
                            />
                        ) : (
                            <span>
                PRODUCT IMAGE
            </span>
                        )}
                    </div>

                    {product.imageUrls && product.imageUrls.length > 0 && (
                        <div className="product-image-thumbnails">

                            {product.imageUrls.map((imageUrl, index) => (
                                <button
                                    key={index}
                                    className={`product-image-thumbnail ${
                                        selectedImage === imageUrl
                                            ? 'active'
                                            : ''
                                    }`}
                                    onClick={() => setSelectedImage(imageUrl)}
                                >
                                    <img
                                        src={imageUrl}
                                        alt={`${product.name} ${index + 1}`}
                                    />
                                </button>
                            ))}

                        </div>
                    )}

                </div>

                <div className="product-details-info">

                    <p className="product-details-brand">
                        {product.brand}
                    </p>

                    <h1>
                        {product.name}
                    </h1>

                    <p className="product-details-description">
                        {product.description}
                    </p>

                    <p className="product-details-price">
                        ₹{product.price.toLocaleString('en-IN')}
                    </p>

                    <div className="product-details-divider" />

                    <div className="product-details-meta">

                        <p>
                            <strong>Category:</strong> {product.category.name}
                        </p>

                    </div>

                    <div className="product-details-divider" />

                    <div className="quantity-section">

                        <p className="quantity-label">
                            Quantity
                        </p>

                        <div className="quantity-selector">
                            <button onClick={() => {
                                    if (quantity > 1) {
                                        setQuantity(quantity - 1)
                                    }
                                }}
                            >
                                −
                            </button>

                            <span>
                                {quantity}
                            </span>

                            <button     onClick={() => {
                                    setQuantity(quantity + 1)
                                }}
                            >
                                +
                            </button>

                        </div>

                    </div>

                    <div className="product-details-actions">

                        <button
                            className="add-to-cart-large"
                            onClick={handleAddToCart}
                            disabled={addingToCart}
                            >
                            {addingToCart ? 'Adding...' : 'Add to Cart'}
                        </button>

                        <button className="wishlist-large">
                            ♡
                        </button>

                    </div>

                </div>

            </div>

        </main>
    )
}

export default ProductDetails


