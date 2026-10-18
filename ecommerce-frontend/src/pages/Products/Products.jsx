import { useEffect, useState } from 'react'
import ProductCard from '../../components/ProductCard'
import { getProducts, getProductsByCategory } from '../../services/productService'
import { useSearchParams } from 'react-router-dom'

function Products() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [searchParams] = useSearchParams()
    const category = searchParams.get('category')

    const [searchTerm, setSearchTerm] = useState('')

    const [sortOption, setSortOption] = useState('')

    const [selectedBrands, setSelectedBrands] = useState([])

    const [selectedCategories, setSelectedCategories] = useState([])

    const [minPrice, setMinPrice] = useState('')
    const [maxPrice, setMaxPrice] = useState('')

    const filteredProducts = products.filter((product) => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.brand.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesBrand =
            selectedBrands.length === 0 ||
            selectedBrands.includes(product.brand)

        const matchesCategory =
            selectedCategories.length === 0 || selectedCategories.includes(product.category?.name || product.categoryName)

        const matchesMinPrice =
            minPrice === '' || product.price >= Number(minPrice)

        const matchesMaxPrice =
            maxPrice === '' || product.price <= Number(maxPrice)

        return (
            matchesSearch &&
            matchesBrand &&
            matchesCategory &&
            matchesMinPrice &&
            matchesMaxPrice
        )
    })
    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortOption === 'price-low') {
            return a.price - b.price
        }

        if (sortOption === 'price-high') {
            return b.price - a.price
        }

        if (sortOption === 'name') {
            return a.name.localeCompare(b.name)
        }

        return 0
    })

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = category ? await getProductsByCategory(category) : await getProducts()
                setProducts(category ? response : response.data)
            } catch (error) {
                console.error(error)
                setError('Unable to load products.')
            } finally {
                setLoading(false)
            }
        }
        loadProducts()
    }, [category])

    return (
        <main className="products-page">

            <div className="products-container">

                <div className="products-header">

                    <p className="section-eyebrow">
                        SHOP
                    </p>

                    <h1>{category || 'All Products'}</h1>

                    <p>
                        {category ? `Explore our ${category} collection.` : 'Discover products selected for modern everyday living.'}
                    </p>

                </div>

                <div className="products-toolbar">

                    <input
                        type="text"
                        placeholder="Search products..."
                        className="product-search"
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                    />

                    <select className="product-sort"
                        value={sortOption}
                        onChange={(event) => setSortOption(event.target.value)}
                        >
                        <option value="">
                            Sort by
                        </option>

                        <option value="price-low">
                            Price: Low to High
                        </option>

                        <option value="price-high">
                            Price: High to Low
                        </option>

                        <option value="name">
                            Name
                        </option>
                    </select>

                </div>

                <div className="products-layout">

                    <aside className="products-filters">

                        <h2>
                            Filters
                        </h2>

                        <div className="filter-group">

                            <h3>
                                Category
                            </h3>

                            <label>
                                <input type="checkbox"
                                    checked={selectedCategories.length === 0}
                                    onChange={() => setSelectedCategories([])}
                                />
                                All
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.includes('Electronics')}
                                    onChange={() => {
                                        setSelectedCategories((currentCategories) =>
                                            currentCategories.includes('Electronics')
                                                ? currentCategories.filter(
                                                    (category) => category !== 'Electronics'
                                                )
                                                : [...currentCategories, 'Electronics']
                                        )
                                    }}
                                />
                                Electronics
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.includes('Fashion')}
                                    onChange={() => {
                                        setSelectedCategories((currentCategories) =>
                                            currentCategories.includes('Fashion')
                                                ? currentCategories.filter(
                                                    (category) => category !== 'Fashion'
                                                )
                                                : [...currentCategories, 'Fashion']
                                        )
                                    }}
                                />
                                Fashion
                            </label>

                            <label>
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.includes('Accessories')}
                                    onChange={() => {
                                        setSelectedCategories((currentCategories) =>
                                            currentCategories.includes('Accessories')
                                                ? currentCategories.filter(
                                                    (category) => category !== 'Accessories'
                                                )
                                                : [...currentCategories, 'Accessories']
                                        )
                                    }}
                                />
                                Accessories
                            </label>

                        </div>

                        <div className="filter-group">

                            <h3>
                                Brand
                            </h3>

                            <label>
                                <input type="checkbox"
                                       checked={selectedBrands.includes('Apple')}
                                       onChange={() => {
                                           setSelectedBrands((currentBrands) =>
                                               currentBrands.includes('Apple')
                                                   ? currentBrands.filter((brand) => brand !== 'Apple') : [...currentBrands, 'Apple']
                                           )
                                       }}
                                />Apple
                            </label>

                            <label>
                                <input type="checkbox"
                                       checked={selectedBrands.includes('Samsung')}
                                       onChange={() => {
                                           setSelectedBrands((currentBrands) =>
                                               currentBrands.includes('Samsung')
                                                   ? currentBrands.filter((brand) => brand !== 'Samsung') : [...currentBrands, 'Samsung']
                                           )
                                       }}
                                />Samsung
                            </label>

                            <label>
                                <input type="checkbox"
                                       checked={selectedBrands.includes('Sony')}
                                       onChange={() => {
                                           setSelectedBrands((currentBrands) =>
                                               currentBrands.includes('Sony')
                                                   ? currentBrands.filter((brand) => brand !== 'Sony') : [...currentBrands, 'Sony']
                                           )
                                       }}
                                />Sony
                            </label>

                            <label>
                                <input type="checkbox"
                                       checked={selectedBrands.includes('Nike')}
                                       onChange={() => {
                                           setSelectedBrands((currentBrands) =>
                                               currentBrands.includes('Nike')
                                                   ? currentBrands.filter((brand) => brand !== 'Nike') : [...currentBrands, 'Nike']
                                           )
                                       }}
                                />Nike
                            </label>
                        </div>

                        <div className="filter-group">

                            <h3>
                                Price
                            </h3>

                            <div className="price-inputs">

                                <input
                                    type="number"
                                    placeholder="Min"
                                    value={minPrice}
                                    onChange={(event) => setMinPrice(event.target.value)}
                                />

                                <input
                                    type="number"
                                    placeholder="Max"
                                    value={maxPrice}
                                    onChange={(event) => setMaxPrice(event.target.value)}
                                />

                            </div>

                        </div>

                    </aside>

                    <section className="products-results">

                        {loading && ( <p>Loading products...</p> )}
                        {error && ( <p>{error}</p> )}
                        {!loading && !error && products.length === 0 && ( <p>No products available.</p> )}

                        {!loading && !error && products.length > 0 &&
                            (<>
                                <div className="products-results-header">
                                    <p>Showing {sortedProducts.length} products</p>
                                </div>
                                {sortedProducts.length === 0 ? (
                                    <div className="empty-results">
                                        <h2>No products found</h2>
                                        <p>
                                            Try adjusting your search or filters to find what you're
                                            looking for.
                                        </p>
                                    </div>) :
                                    (<div className="products-grid">
                                        {sortedProducts.map((product) => (
                                            <ProductCard key={product.id} product={product} />
                                        ))}
                                    </div>)
                                }
                            </>)
                        }
                    </section>
                </div>
            </div>
        </main>
    )
}

export default Products