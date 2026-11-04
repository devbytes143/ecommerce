
import { useEffect, useState } from 'react'
import ProductCard from '../../components/ProductCard'
import {
    getProducts,
    getProductsByCategory,
} from '../../services/productService'
import { useSearchParams } from 'react-router-dom'

function Products() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [searchParams, setSearchParams] = useSearchParams()
    const category = searchParams.get('category')

    const [searchTerm, setSearchTerm] = useState('')
    const [sortOption, setSortOption] = useState('')
    const [selectedBrands, setSelectedBrands] = useState([])
    const [selectedCategories, setSelectedCategories] = useState([])
    const [minPrice, setMinPrice] = useState('')
    const [maxPrice, setMaxPrice] = useState('')

    const [filtersVisible, setFiltersVisible] = useState(true)
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

    useEffect(() => {
        const loadProducts = async () => {
            setLoading(true)
            setError('')

            try {
                const response = category
                    ? await getProductsByCategory(category)
                    : await getProducts()

                setProducts(category ? response : response.data)
            } catch (err) {
                console.error(err)
                setError('Unable to load products.')
            } finally {
                setLoading(false)
            }
        }

        loadProducts()
    }, [category])

    const toggleBrand = (brand) => {
        setSelectedBrands((current) =>
            current.includes(brand)
                ? current.filter((item) => item !== brand)
                : [...current, brand]
        )
    }

    const toggleCategory = (categoryName) => {
        setSelectedCategories((current) =>
            current.includes(categoryName)
                ? current.filter((item) => item !== categoryName)
                : [...current, categoryName]
        )
    }

    const removeUrlCategory = () => {
        const nextParams = new URLSearchParams(searchParams)
        nextParams.delete('category')
        setSearchParams(nextParams)
    }

    const clearAllFilters = () => {
        setSearchTerm('')
        setSelectedBrands([])
        setSelectedCategories([])
        setMinPrice('')
        setMaxPrice('')
        removeUrlCategory()
    }

    const normalizedSearch = searchTerm.trim().toLowerCase()

    const filteredProducts = products.filter((product) => {
        const matchesSearch =
            String(product.name ?? '').toLowerCase().includes(normalizedSearch) ||
            String(product.brand ?? '').toLowerCase().includes(normalizedSearch)

        const productCategory =
            product.category?.name ?? product.categoryName ?? ''

        const matchesBrand =
            selectedBrands.length === 0 ||
            selectedBrands.includes(product.brand)

        const matchesCategory =
            selectedCategories.length === 0 ||
            selectedCategories.includes(productCategory)

        const matchesMinPrice =
            minPrice === '' || Number(product.price) >= Number(minPrice)

        const matchesMaxPrice =
            maxPrice === '' || Number(product.price) <= Number(maxPrice)

        return (
            matchesSearch &&
            matchesBrand &&
            matchesCategory &&
            matchesMinPrice &&
            matchesMaxPrice
        )
    })

    const sortedProducts = [...filteredProducts].sort((a, b) => {
        if (sortOption === 'price-low') return a.price - b.price
        if (sortOption === 'price-high') return b.price - a.price
        if (sortOption === 'name') return a.name.localeCompare(b.name)
        return 0
    })

    const hasActiveFilters =
        searchTerm.trim() !== '' ||
        selectedBrands.length > 0 ||
        selectedCategories.length > 0 ||
        minPrice !== '' ||
        maxPrice !== '' ||
        Boolean(category)

    const activeFilterCount =
        (searchTerm.trim() ? 1 : 0) +
        selectedBrands.length +
        selectedCategories.length +
        (category ? 1 : 0) +
        (minPrice !== '' ? 1 : 0) +
        (maxPrice !== '' ? 1 : 0)

    const removeBrand = (brand) => toggleBrand(brand)
    const removeCategory = (categoryName) => toggleCategory(categoryName)

    const filterContent = (
        <>
            <div className="products-filters-heading">
                <div>
                    <h2>Filters</h2>
                    <p>Refine your results</p>
                </div>

                <button
                    type="button"
                    className="filter-close-button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                >
                    ×
                </button>
            </div>

            <div className="filter-group">
                <h3>Category</h3>

                <label>
                    <input
                        type="checkbox"
                        checked={
                            selectedCategories.length === 0 &&
                            !category
                        }
                        onChange={() => {
                            setSelectedCategories([])
                            removeUrlCategory()
                        }}
                    />
                    All
                </label>

                {['Electronics', 'Fashion', 'Accessories'].map((item) => (
                    <label key={item}>
                        <input
                            type="checkbox"
                            checked={selectedCategories.includes(item)}
                            onChange={() => toggleCategory(item)}
                        />
                        {item}
                    </label>
                ))}
            </div>

            <div className="filter-group">
                <h3>Brand</h3>

                {['Apple', 'Samsung', 'Sony', 'Nike'].map((brand) => (
                    <label key={brand}>
                        <input
                            type="checkbox"
                            checked={selectedBrands.includes(brand)}
                            onChange={() => toggleBrand(brand)}
                        />
                        {brand}
                    </label>
                ))}
            </div>

            <div className="filter-group">
                <h3>Price range</h3>

                <div className="price-inputs">
                    <input
                        type="number"
                        min="0"
                        placeholder="Min ₹"
                        value={minPrice}
                        onChange={(event) => setMinPrice(event.target.value)}
                        aria-label="Minimum price"
                    />

                    <input
                        type="number"
                        min="0"
                        placeholder="Max ₹"
                        value={maxPrice}
                        onChange={(event) => setMaxPrice(event.target.value)}
                        aria-label="Maximum price"
                    />
                </div>
            </div>

            <button
                type="button"
                className="filter-clear-button"
                onClick={clearAllFilters}
            >
                Clear all filters
            </button>

            <button
                type="button"
                className="filter-apply-button"
                onClick={() => setMobileFiltersOpen(false)}
            >
                Show {sortedProducts.length} products
            </button>
        </>
    )

    return (
        <main className="products-page">
            <div className="products-container">
                <div className="products-header">
                    <p className="section-eyebrow">SHOP</p>

                    <h1>{category || 'All Products'}</h1>

                    <p>
                        {category
                            ? `Explore our ${category} collection.`
                            : 'Discover products selected for modern everyday living.'}
                    </p>
                </div>

                <div className="products-toolbar">
                    <input
                        type="search"
                        placeholder="Search products..."
                        className="product-search"
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        aria-label="Search products"
                    />

                    <div className="products-toolbar-actions">
                        <button
                            type="button"
                            className="filter-toggle-button desktop-filter-toggle"
                            onClick={() => setFiltersVisible((visible) => !visible)}
                        >
                            <span aria-hidden="true">☷</span>
                            {filtersVisible ? 'Hide filters' : 'Show filters'}
                            {activeFilterCount > 0 && (
                                <span className="filter-count">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>

                        <button
                            type="button"
                            className="filter-toggle-button mobile-filter-toggle"
                            onClick={() => setMobileFiltersOpen(true)}
                        >
                            <span aria-hidden="true">☷</span>
                            Filters
                            {activeFilterCount > 0 && (
                                <span className="filter-count">
                                    {activeFilterCount}
                                </span>
                            )}
                        </button>

                        <select
                            className="product-sort"
                            value={sortOption}
                            onChange={(event) => setSortOption(event.target.value)}
                            aria-label="Sort products"
                        >
                            <option value="">Sort by</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="name">Name</option>
                        </select>
                    </div>
                </div>

                {hasActiveFilters && (
                    <div className="applied-filters">
                        <div className="applied-filters-heading">
                            <span>Applied filters</span>

                            <button
                                type="button"
                                onClick={clearAllFilters}
                            >
                                Clear all
                            </button>
                        </div>

                        <div className="applied-filter-chips">
                            {searchTerm.trim() && (
                                <button
                                    type="button"
                                    className="filter-chip"
                                    onClick={() => setSearchTerm('')}
                                >
                                    Search: {searchTerm}
                                    <span>×</span>
                                </button>
                            )}

                            {category && (
                                <button
                                    type="button"
                                    className="filter-chip"
                                    onClick={removeUrlCategory}
                                >
                                    Category: {category}
                                    <span>×</span>
                                </button>
                            )}

                            {selectedCategories.map((item) => (
                                <button
                                    type="button"
                                    className="filter-chip"
                                    key={item}
                                    onClick={() => removeCategory(item)}
                                >
                                    Category: {item}
                                    <span>×</span>
                                </button>
                            ))}

                            {selectedBrands.map((brand) => (
                                <button
                                    type="button"
                                    className="filter-chip"
                                    key={brand}
                                    onClick={() => removeBrand(brand)}
                                >
                                    Brand: {brand}
                                    <span>×</span>
                                </button>
                            ))}

                            {minPrice !== '' && (
                                <button
                                    type="button"
                                    className="filter-chip"
                                    onClick={() => setMinPrice('')}
                                >
                                    Min price: ₹{minPrice}
                                    <span>×</span>
                                </button>
                            )}

                            {maxPrice !== '' && (
                                <button
                                    type="button"
                                    className="filter-chip"
                                    onClick={() => setMaxPrice('')}
                                >
                                    Max price: ₹{maxPrice}
                                    <span>×</span>
                                </button>
                            )}
                        </div>
                    </div>
                )}

                <div className={`products-layout ${!filtersVisible ? 'filters-hidden' : ''}`}>
                    {filtersVisible && (
                        <aside className="products-filters desktop-filters">
                            {filterContent}
                        </aside>
                    )}

                    <section className="products-results">
                        {loading && <p>Loading products...</p>}

                        {error && <p>{error}</p>}

                        {!loading && !error && products.length === 0 && (
                            <p>No products available.</p>
                        )}

                        {!loading && !error && products.length > 0 && (
                            <>
                                <div className="products-results-header">
                                    <p>
                                        Showing <strong>{sortedProducts.length}</strong>
                                        {' '}of {products.length} products
                                    </p>
                                </div>

                                {sortedProducts.length === 0 ? (
                                    <div className="empty-results">
                                        <h2>No products found</h2>
                                        <p>
                                            Try adjusting your search or filters to find
                                            what you're looking for.
                                        </p>
                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                className="filter-clear-button"
                                                onClick={clearAllFilters}
                                            >
                                                Clear all filters
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="products-grid">
                                        {sortedProducts.map((product) => (
                                            <ProductCard
                                                key={product.id}
                                                product={product}
                                            />
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </section>
                </div>
            </div>

            {mobileFiltersOpen && (
                <div
                    className="mobile-filter-overlay"
                    onClick={() => setMobileFiltersOpen(false)}
                >
                    <aside
                        className="mobile-filter-drawer"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {filterContent}
                    </aside>
                </div>
            )}
        </main>
    )
}

export default Products