import { useEffect, useState } from 'react'
import {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
} from '../../services/productService'
import { getCategories } from '../../services/categoryService'

const PAGE_SIZE = 10

const EMPTY_FORM = {
    name: '',
    price: '',
    brand: '',
    description: '',
    categoryId: '',
    primaryImageUrl: '',
    imageUrls: '',
}

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
})

function AdminProducts() {
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])

    const [search, setSearch] = useState('')
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const [form, setForm] = useState(EMPTY_FORM)
    const [editingId, setEditingId] = useState(null)
    const [formOpen, setFormOpen] = useState(false)

    const [loading, setLoading] = useState(true)
    const [categoriesLoading, setCategoriesLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    async function loadProducts() {
        setLoading(true)
        setError('')

        try {
            const response = await getProducts(page, PAGE_SIZE)

            setProducts(response.data ?? [])
            setTotalPages(response.totalPages ?? 0)
            setTotalElements(response.totalElements ?? 0)
        } catch (err) {
            console.error('Failed to load products:', err)
            setError(
                err.response?.data?.message ||
                'Unable to load products. Check your access and connection.'
            )
        } finally {
            setLoading(false)
        }
    }

    async function loadCategories() {
        setCategoriesLoading(true)

        try {
            const response = await getCategories(0, 100)
            setCategories(response.data ?? [])
        } catch (err) {
            console.error('Failed to load categories:', err)
            setError('Unable to load categories for the product form.')
        } finally {
            setCategoriesLoading(false)
        }
    }

    useEffect(() => {
        loadProducts()
    }, [page])

    useEffect(() => {
        loadCategories()
    }, [])

    const normalizedSearch = search.trim().toLowerCase()

    const filteredProducts = products.filter((product) => {
        const categoryName = product.category?.name ?? ''

        return [
            product.name,
            product.brand,
            categoryName,
            String(product.id),
        ].some((value) =>
            String(value ?? '').toLowerCase().includes(normalizedSearch)
        )
    })

    function handleInputChange(event) {
        const { name, value } = event.target

        setForm((current) => ({
            ...current,
            [name]: value,
        }))
    }

    function openCreateForm() {
        setEditingId(null)
        setForm({ ...EMPTY_FORM })
        setFormOpen(true)
        setError('')
        setSuccess('')
    }

    function openEditForm(product) {
        setEditingId(product.id)

        setForm({
            name: product.name ?? '',
            price: String(product.price ?? ''),
            brand: product.brand ?? '',
            description: product.description ?? '',
            categoryId: String(product.category?.id ?? ''),
            primaryImageUrl: product.primaryImageUrl ?? '',
            imageUrls: (product.imageUrls ?? []).join('\n'),
        })

        setFormOpen(true)
        setError('')
        setSuccess('')
    }

    function closeForm() {
        setFormOpen(false)
        setEditingId(null)
        setForm({ ...EMPTY_FORM })
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setSuccess('')

        const price = Number(form.price)
        const categoryId = Number(form.categoryId)

        if (!form.name.trim()) {
            setError('Product name is required.')
            return
        }

        if (!Number.isFinite(price) || price <= 0) {
            setError('Price must be greater than 0.')
            return
        }

        if (!form.brand.trim()) {
            setError('Brand is required.')
            return
        }

        if (!form.description.trim()) {
            setError('Description is required.')
            return
        }

        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            setError('Please select a category.')
            return
        }

        const imageUrls = form.imageUrls
            .split('\n')
            .map((url) => url.trim())
            .filter((url) => url)

        const productData = {
            name: form.name.trim(),
            price,
            brand: form.brand.trim(),
            description: form.description.trim(),
            categoryId,
            primaryImageUrl: form.primaryImageUrl.trim(),
            imageUrls,
        }

        setSaving(true)

        try {
            if (editingId !== null) {
                await updateProduct(editingId, productData)

                closeForm()
                setSuccess('Product updated successfully.')

                await loadProducts()
            } else {
                await createProduct(productData)

                setSuccess('Product created successfully.')
                closeForm()

                // New products normally appear on the final page when
                // the backend sorts products by ascending ID.
                const nextPage = Math.floor(totalElements / PAGE_SIZE)

                if (nextPage !== page) {
                    setPage(nextPage)
                } else {
                    await loadProducts()
                }
            }
        } catch (err) {
            console.error('Failed to save product:', err)

            setError(
                err.response?.data?.message ||
                'Unable to save product. Check the entered values and try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(product) {
        const confirmed = window.confirm(
            `Delete "${product.name}"? This action cannot be undone.`
        )

        if (!confirmed) return

        setDeletingId(product.id)
        setError('')
        setSuccess('')

        try {
            await deleteProduct(product.id)

            const nextPage =
                products.length === 1 && page > 0 ? page - 1 : page

            setSuccess(`Product "${product.name}" deleted successfully.`)

            if (nextPage !== page) {
                setPage(nextPage)
            } else {
                await loadProducts()
            }
        } catch (err) {
            console.error('Failed to delete product:', err)

            setError(
                err.response?.data?.message ||
                'Unable to delete product. It may be referenced by another record.'
            )
        } finally {
            setDeletingId(null)
        }
    }

    const previewImageUrls = [
        form.primaryImageUrl.trim(),
        ...form.imageUrls
            .split('\n')
            .map((url) => url.trim())
            .filter(Boolean),
    ].filter((url, index, urls) => urls.indexOf(url) === index)

    return (
        <main className="admin-products-page">
            <header className="admin-products-heading">
                <span className="admin-eyebrow">
                    SHOPX ADMINISTRATION
                </span>

                <h1>Product management</h1>

                <p>
                    Create products, update product details, and manage your catalog.
                </p>
            </header>

            {error && (
                <div
                    className="admin-order-alert admin-order-alert-error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    className="admin-order-alert admin-order-alert-success"
                    role="status"
                >
                    {success}
                </div>
            )}

            <section className="admin-product-panel">
                <div className="admin-product-toolbar">
                    <div>
                        <h2>All products</h2>
                        <p>{totalElements} products in your catalog</p>
                    </div>

                    <button
                        type="button"
                        className="admin-product-primary-button"
                        onClick={openCreateForm}
                    >
                        + Add product
                    </button>
                </div>

                {formOpen && (
                    <form
                        className="admin-product-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="admin-product-form-heading">
                            <div>
                                <h2>
                                    {editingId !== null
                                        ? `Edit product #${editingId}`
                                        : 'Create a product'}
                                </h2>

                                <p>
                                    Complete all fields before saving.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="admin-product-close-button"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                Close
                            </button>
                        </div>

                        <div className="admin-product-form-grid">
                            <label>
                                Product name
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleInputChange}
                                    maxLength={100}
                                    required
                                    placeholder="e.g. iPhone 16"
                                />
                            </label>

                            <label>
                                Price (₹)
                                <input
                                    name="price"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    value={form.price}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="89999"
                                />
                            </label>

                            <label>
                                Brand
                                <input
                                    name="brand"
                                    value={form.brand}
                                    onChange={handleInputChange}
                                    maxLength={100}
                                    required
                                    placeholder="e.g. Apple"
                                />
                            </label>

                            <label>
                                Category
                                <select
                                    name="categoryId"
                                    value={form.categoryId}
                                    onChange={handleInputChange}
                                    required
                                    disabled={categoriesLoading}
                                >
                                    <option value="">
                                        {categoriesLoading
                                            ? 'Loading categories...'
                                            : 'Select a category'}
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label>
                                Primary image URL
                                <input
                                    name="primaryImageUrl"
                                    type="url"
                                    value={form.primaryImageUrl}
                                    onChange={handleInputChange}
                                    placeholder="https://example.com/product-image.jpg"
                                />
                            </label>

                            <label className="admin-product-description-field">
                                Product image URLs
                                <textarea
                                    name="imageUrls"
                                    value={form.imageUrls}
                                    onChange={handleInputChange}
                                    rows={5}
                                    placeholder={`Enter one image URL per line`}
                                />
                                <span>Add one image URL per line</span>
                            </label>

                            <label className="admin-product-description-field">
                                Description
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleInputChange}
                                    maxLength={500}
                                    rows={4}
                                    required
                                    placeholder="Describe the product..."
                                />

                                <span>
                                    {form.description.length}/500 characters
                                </span>
                            </label>
                        </div>

                        {previewImageUrls.length > 0 && (
                            <div className="admin-product-image-preview">
                                <h3>Image preview</h3>

                                <div className="admin-product-image-preview-grid">
                                    {previewImageUrls.map((url, index) => (
                                        <div
                                            className="admin-product-image-preview-item"
                                            key={url}
                                        >
                                            <img
                                                src={url}
                                                alt={`Product preview ${index + 1}`}
                                                loading="lazy"
                                                onError={(event) => {
                                                    event.currentTarget.style.display = 'none'
                                                }}
                                            />

                                            {index === 0 && (
                                                <span className="admin-product-primary-image-label">
                            Primary
                        </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="admin-product-form-actions">
                            <button
                                type="button"
                                className="admin-product-secondary-button"
                                onClick={closeForm}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="admin-product-primary-button"
                                disabled={saving || categoriesLoading}
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingId !== null
                                        ? 'Save changes'
                                        : 'Create product'}
                            </button>
                        </div>
                    </form>
                )}

                <div className="admin-product-toolbar admin-product-list-toolbar">
                    <div>
                        <h2>Product inventory</h2>
                        <p>Search products on the current page.</p>
                    </div>

                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search name, brand, category..."
                        aria-label="Search products on the current page"
                    />
                </div>

                <div className="admin-table-container">
                    <table className="admin-orders-table admin-products-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Image</th>
                            <th>Product</th>
                            <th>Brand</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="7" className="admin-table-message">
                                    Loading products...
                                </td>
                            </tr>
                        )}

                        {!loading && filteredProducts.length === 0 && (
                            <tr>
                                <td colSpan="7" className="admin-table-message">
                                    {products.length === 0
                                        ? 'No products found.'
                                        : 'No products match your search on this page.'}
                                </td>
                            </tr>
                        )}

                        {!loading && filteredProducts.map((product) => (
                            <tr key={product.id}>
                                <td>#{product.id}</td>

                                <td>
                                    <div className="admin-product-thumbnail">
                                        {product.primaryImageUrl ? (
                                            <img
                                                src={product.primaryImageUrl}
                                                alt={product.name}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <span>No image</span>
                                        )}
                                    </div>
                                </td>

                                <td className="admin-product-name">
                                    {product.name}
                                </td>

                                <td>{product.brand || '—'}</td>

                                <td>{product.category?.name || '—'}</td>

                                <td className="admin-order-amount">
                                    {currencyFormatter.format(
                                        Number(product.price ?? 0)
                                    )}
                                </td>

                                <td>
                                    <div className="admin-product-row-actions">
                                        <button
                                            type="button"
                                            className="admin-product-edit-button"
                                            onClick={() => openEditForm(product)}
                                            disabled={deletingId !== null}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="admin-product-delete"
                                            onClick={() => handleDelete(product)}
                                            disabled={
                                                deletingId === product.id ||
                                                saving
                                            }
                                        >
                                            {deletingId === product.id
                                                ? 'Deleting...'
                                                : 'Delete'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <div className="admin-pagination">
                    <button
                        type="button"
                        onClick={() => setPage((current) => current - 1)}
                        disabled={loading || page <= 0}
                    >
                        ← Previous
                    </button>

                    <span>
                        Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
                    </span>

                    <button
                        type="button"
                        onClick={() => setPage((current) => current + 1)}
                        disabled={loading || page + 1 >= totalPages}
                    >
                        Next →
                    </button>
                </div>
            </section>
        </main>
    )
}

export default AdminProducts