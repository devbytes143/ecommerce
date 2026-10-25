import { useEffect, useState } from 'react'
import { getCategories } from '../services/categoryService'
import { Link } from 'react-router-dom'
import CategoryCard from "./CategoryCard.jsx";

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
                <div>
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
                <div>
                    {categories.length > 8 && (
                        <div className="category-section-footer">
                            <Link
                                to="/categories"
                                className="all-categories-link"
                            >
                                Explore all categories
                                <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {loading && ( <p>Loading categories...</p> )}
            {error && ( <p>{error}</p> )}
            {!loading && !error && categories.length === 0 && ( <p>No categories available.</p> )}

            {!loading && !error && categories.length > 0 && (
                <>
                    <div className="category-grid">
                        {categories.slice(0, 8).map((category) => (
                            <CategoryCard
                                key={category.id}
                                category={category}
                            />
                        ))}
                    </div>
                </>
            )}

        </section>
    )
}

export default CategorySection