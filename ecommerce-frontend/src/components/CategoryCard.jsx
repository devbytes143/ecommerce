import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function CategoryCard({ category }) {
    const imageUrl = category.imageUrl || ''
    const [imageFailed, setImageFailed] = useState(false)

    useEffect(() => {
        setImageFailed(false)
    }, [imageUrl])

    return (
        <Link
            to={`/products?category=${encodeURIComponent(category.name)}`}
            className="category-card"
            aria-label={`Explore ${category.name} products`}
        >
            <div className="category-card-image">
                {imageUrl && !imageFailed ? (
                    <img
                        src={imageUrl}
                        alt={category.name}
                        loading="lazy"
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div
                        className="category-card-image-placeholder"
                        aria-hidden="true"
                    >
                        <span>SHOPX</span>
                    </div>
                )}

                <span className="category-card-arrow" aria-hidden="true">
                    <span className="category-arrow-icon">↗</span>
                </span>
            </div>

            <div className="category-card-info">
                <div className="category-card-title-wrap">
                    <h3>{category.name}</h3>
                    <p>
                        {category.description || 'Discover products in this category.'}
                    </p>
                </div>

                <span
                    className="category-card-bottom-arrow"
                    aria-hidden="true"
                >
                    →
                </span>
            </div>
        </Link>
    )
}

export default CategoryCard