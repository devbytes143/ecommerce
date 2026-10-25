import { useEffect, useState } from 'react'
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from '../../services/categoryService'

const PAGE_SIZE = 10

const EMPTY_FORM = {
    name: '',
    description: '',
    imageUrl: '',
}

function CategoryImagePreview({ imageUrl, name }) {
    const [imageFailed, setImageFailed] = useState(false)

    useEffect(() => {
        setImageFailed(false)
    }, [imageUrl])

    return (
        <div className="admin-product-image-preview">
            <h3>Image preview</h3>

            <div className="admin-product-image-preview-grid">
                <div className="admin-product-image-preview-item">
                    {imageUrl.trim() && !imageFailed ? (
                        <img
                            src={imageUrl.trim()}
                            alt={`${name || 'Category'} preview`}
                            onError={() => setImageFailed(true)}
                        />
                    ) : (
                        <div className="admin-category-image-placeholder">
                            <span>
                                {imageFailed ? 'Image unavailable' : 'Image preview'}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

function AdminCategories() {
    const [categories, setCategories] = useState([])

    const [search, setSearch] = useState('')
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const [form, setForm] = useState(EMPTY_FORM)
    const [editingId, setEditingId] = useState(null)
    const [formOpen, setFormOpen] = useState(false)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    async function loadCategories() {
        setLoading(true)
        setError('')

        try {
            const response = await getCategories(page, PAGE_SIZE)

            setCategories(response.data ?? [])
            setTotalPages(response.totalPages ?? 0)
            setTotalElements(response.totalElements ?? 0)
        } catch (err) {
            console.error('Failed to load categories:', err)
            setError(
                err.response?.data?.message ||
                'Unable to load categories. Check your access and connection.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadCategories()
    }, [page])

    const normalizedSearch = search.trim().toLowerCase()

    const filteredCategories = categories.filter((category) => {
        return [
            category.name,
            category.description,
            String(category.id),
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

    function openEditForm(category) {
        setEditingId(category.id)

        setForm({
            name: category.name ?? '',
            description: category.description ?? '',
            imageUrl: category.imageUrl ?? '',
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

        if (!form.name.trim()) {
            setError('Category name is required.')
            return
        }

        const categoryData = {
            name: form.name.trim(),
            description: form.description.trim(),
            imageUrl: form.imageUrl.trim(),
        }

        setSaving(true)

        try {
            if (editingId !== null) {
                await updateCategory(editingId, categoryData)

                closeForm()
                setSuccess('Category updated successfully.')
                await loadCategories()
            } else {
                await createCategory(categoryData)

                closeForm()
                setSuccess('Category created successfully.')

                // Refresh the first page after creating a category.
                if (page !== 0) {
                    setPage(0)
                } else {
                    await loadCategories()
                }
            }
        } catch (err) {
            console.error('Failed to save category:', err)
            setError(
                err.response?.data?.message ||
                'Unable to save category. Check the entered values and try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(category) {
        const confirmed = window.confirm(
            `Delete the category "${category.name}"? This action cannot be undone.`
        )

        if (!confirmed) return

        setDeletingId(category.id)
        setError('')
        setSuccess('')

        try {
            await deleteCategory(category.id)

            const nextPage =
                categories.length === 1 && page > 0 ? page - 1 : page

            if (editingId === category.id) {
                closeForm()
            }

            setSuccess('Category deleted successfully.')

            if (nextPage !== page) {
                setPage(nextPage)
            } else {
                await loadCategories()
            }
        } catch (err) {
            console.error('Failed to delete category:', err)
            setError(
                err.response?.data?.message ||
                'Unable to delete category. It may still be referenced by products.'
            )
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <main className="admin-products-page admin-categories-page">
            <header className="admin-products-heading admin-categories-heading">
                <span className="admin-eyebrow">
                    SHOPX ADMINISTRATION
                </span>

                <h1>Category management</h1>

                <p>Create and organize your store's categories.</p>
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
                        <h2>All categories</h2>
                        <p>{totalElements} categories in your store</p>
                    </div>

                    <button
                        type="button"
                        className="admin-product-primary-button"
                        onClick={openCreateForm}
                        disabled={saving}
                    >
                        + Add category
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
                                        ? `Edit category #${editingId}`
                                        : 'Create a category'}
                                </h2>

                                <p>
                                    Complete the category details before saving.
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
                                Category name
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleInputChange}
                                    maxLength={100}
                                    required
                                    placeholder="e.g. Home & Living"
                                />
                            </label>

                            <label className="admin-product-description-field">
                                Description
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleInputChange}
                                    maxLength={500}
                                    rows={4}
                                    placeholder="Describe the category..."
                                />

                                <span>
                                    {form.description.length}/500 characters
                                </span>
                            </label>

                            <label className="admin-product-description-field">
                                Image URL
                                <input
                                    name="imageUrl"
                                    type="url"
                                    value={form.imageUrl}
                                    onChange={handleInputChange}
                                    maxLength={1000}
                                    placeholder="https://example.com/category-image.jpg"
                                />

                                <span>
                                    Paste a publicly accessible image URL.
                                </span>
                            </label>
                        </div>

                        <CategoryImagePreview
                            imageUrl={form.imageUrl}
                            name={form.name}
                        />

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
                                disabled={saving}
                            >
                                {saving
                                    ? 'Saving...'
                                    : editingId !== null
                                        ? 'Save changes'
                                        : 'Create category'}
                            </button>
                        </div>
                    </form>
                )}


                <div className="admin-product-toolbar admin-product-list-toolbar">
                    <div>
                        <h2>Category inventory</h2>
                        <p>Search categories on the current page.</p>
                    </div>

                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search name, description..."
                        aria-label="Search categories on the current page"
                    />
                </div>


                <div className="admin-table-container admin-category-table-wrapper">
                    <table className="admin-orders-table admin-products-table admin-category-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Image</th>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="5" className="admin-table-message">
                                    Loading categories...
                                </td>
                            </tr>
                        )}

                        {!loading && filteredCategories.length === 0 && (
                            <tr>
                                <td colSpan="5" className="admin-table-message">
                                    {categories.length === 0
                                        ? 'No categories found.'
                                        : 'No categories match your search on this page.'}
                                </td>
                            </tr>
                        )}

                        {!loading && filteredCategories.map((category) => (
                            <tr key={category.id}>
                                <td>#{category.id}</td>

                                <td>
                                    <div className="admin-product-thumbnail">
                                        {category.imageUrl ? (
                                            <img
                                                src={category.imageUrl}
                                                alt={category.name}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <span>No image</span>
                                        )}
                                    </div>
                                </td>

                                <td className="admin-product-name">
                                    {category.name}
                                </td>

                                <td>
                                    {category.description || '—'}
                                </td>

                                <td>
                                    <div className="admin-product-row-actions">
                                        <button
                                            type="button"
                                            className="admin-product-edit-button"
                                            onClick={() => openEditForm(category)}
                                            disabled={
                                                saving || deletingId !== null
                                            }
                                        >
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="admin-product-delete"
                                            onClick={() => handleDelete(category)}
                                            disabled={
                                                deletingId === category.id ||
                                                saving
                                            }
                                        >
                                            {deletingId === category.id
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

export default AdminCategories