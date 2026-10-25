import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCategories } from '../../services/categoryService'
import CategoryCard from "../../components/CategoryCard.jsx";

function Categories() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const response = await getCategories()
                setCategories(response.data ?? [])
            } catch (err) {
                console.error('Failed to load categories:', err)
                setError('Unable to load categories. Please try again later.')
            } finally {
                setLoading(false)
            }
        }

        loadCategories()
    }, [])

    return (
        <main className="categories-page">
            <header className="categories-page-heading">
                <p className="section-eyebrow">EXPLORE SHOPX</p>
                <h1>Shop by Category</h1>
                <p>
                    Discover products across our carefully selected categories.
                    Find something you love.
                </p>
            </header>

            {loading && (
                <p className="categories-page-message">
                    Loading categories...
                </p>
            )}

            {!loading && error && (
                <p className="categories-page-message categories-page-error"
                   role="alert">
                    {error}
                </p>
            )}

            {!loading && !error && categories.length === 0 && (
                <p className="categories-page-message">
                    No categories are available right now.
                </p>
            )}

            {/*{!loading && !error && categories.length > 0 && (*/}
            {/*    <section className="categories-page-grid"*/}
            {/*             aria-label="All product categories">*/}
            {/*        {categories.map((category) => (*/}
            {/*            <Link*/}
            {/*                to={`/products?category=${encodeURIComponent(category.name)}`}*/}
            {/*                className="categories-page-card"*/}
            {/*                key={category.id}*/}
            {/*            >*/}
            {/*                <div className="categories-page-card-content">*/}
            {/*                    <h2>{category.name}</h2>*/}
            {/*                    <p>*/}
            {/*                        Discover products in {category.name}.*/}
            {/*                    </p>*/}
            {/*                    <span className="categories-page-card-link">*/}
            {/*                        Explore category <span aria-hidden="true">→</span>*/}
            {/*                    </span>*/}
            {/*                </div>*/}
            {/*            </Link>*/}
            {/*        ))}*/}
            {/*    </section>*/}
            {/*)}*/}
            {!loading && !error && categories.length > 0 && (
                <section
                    className="categories-page-grid"
                    aria-label="All product categories"
                >
                    {categories.map((category) => (
                        <CategoryCard
                            key={category.id}
                            category={category}
                        />
                    ))}
                </section>
            )}
        </main>
    )
}

export default Categories