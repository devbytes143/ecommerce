import { useEffect, useState } from 'react'
import { getCategories } from '../services/categoryService'
import { Link } from 'react-router-dom'

function CategorySection() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const response = await getCategories()
                setCategories(response.data)
            } catch (error) {
                console.error(error)
                setError('Unable to load categories.')
            } finally {
                setLoading(false)
            }
        }
        loadCategories()
    }, [])

    return (
        <section className="category-section">

            <div className="section-heading">
                <p className="section-eyebrow">
                    EXPLORE
                </p>

                <h2>
                    Shop by Category
                </h2>

                <p>
                    Discover products across our carefully selected categories.
                </p>
            </div>

            {loading && ( <p>Loading categories...</p> )}
            {error && ( <p>{error}</p> )}
            {!loading && !error && categories.length === 0 && ( <p>No categories available.</p> )}

            {!loading && !error && categories.length > 0 && (
            <div className="category-grid">

                {categories.map((category) => (
                    <Link to={`/products?category=${encodeURIComponent(category.name)}`}
                        className="category-card"
                        key={category.id}
                        >
                        <div className="category-card-content">
                            <h3>{category.name}</h3>
                            <p>Discover products in {category.name}.</p>
                            <span>Explore →</span>
                        </div>
                    </Link>
                ))}

            </div>)}

        </section>
    )
}

export default CategorySection