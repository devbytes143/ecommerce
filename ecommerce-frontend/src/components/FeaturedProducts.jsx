import { useEffect, useState } from 'react'
import { getProducts } from '../services/productService'
import { Link } from 'react-router-dom'
import ProductCard from "./ProductCard.jsx";

function FeaturedProducts() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = await getProducts(0,8)
                setProducts(response.data)
            } catch (error) {
                console.error(error)
                setError('Unable to load products.')
            } finally {
                setLoading(false)
            }
        }
        loadProducts()
    }, [])

    return (
        <section className="featured-products">

            <div className="section-heading">
                <div>
                    <p className="section-eyebrow">
                        TRENDING NOW
                    </p>

                    <h2>
                        Featured Products
                    </h2>

                    <p>
                        Discover some of our most popular products.
                    </p>
                </div>
                <div>
                    {products.length > 2 && (
                        <div className="category-section-footer">
                            <Link
                                to="/products"
                                className="all-categories-link"
                            >
                                Explore all products
                                <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {loading && ( <p>Loading products...</p> )}
            {error && ( <p>{error}</p> )}
            {!loading && !error && products.length === 0 && ( <p>No products available.</p> )}

            {!loading && !error && products.length > 0 && (
                <>
                    <div className="product-grid">
                        {products.slice(0, 8).map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                </>
            )}

        </section>
    )
}

export default FeaturedProducts