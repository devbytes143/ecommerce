import { useEffect, useState } from 'react'
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from '../../services/categoryService'

function AdminCategories() {
    const [categories, setCategories] = useState([])
    const [name, setName] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [editingName, setEditingName] = useState('')

    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    async function loadCategories() {
        setLoading(true)
        setError('')

        try {
            const response = await getCategories(page, 10)

            setCategories(response.data ?? [])
            setTotalPages(response.totalPages ?? 0)
            setTotalElements(response.totalElements ?? 0)
        } catch (err) {
            console.error('Failed to load categories:', err)
            setError(
                'Unable to load categories. Check your access and connection.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadCategories()
    }, [page])

    async function handleCreate(event) {
        event.preventDefault()

        const trimmedName = name.trim()

        if (!trimmedName) {
            setError('Category name is required.')
            return
        }

        setSaving(true)
        setError('')
        setSuccess('')

        try {
            await createCategory({ name: trimmedName })
            setName('')
            setPage(0)
            setSuccess('Category created successfully.')

            // Refresh the list even when the current page was already zero.
            const response = await getCategories(0, 10)
            setCategories(response.data ?? [])
            setTotalPages(response.totalPages ?? 0)
            setTotalElements(response.totalElements ?? 0)
        } catch (err) {
            console.error('Failed to create category:', err)
            setError(
                err.response?.data?.message ||
                'Unable to create category. Check the name and try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    function startEditing(category) {
        setEditingId(category.id)
        setEditingName(category.name ?? '')
        setError('')
        setSuccess('')
    }

    function cancelEditing() {
        setEditingId(null)
        setEditingName('')
    }

    async function handleUpdate(categoryId) {
        const trimmedName = editingName.trim()

        if (!trimmedName) {
            setError('Category name is required.')
            return
        }

        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const updated = await updateCategory(categoryId, {
                name: trimmedName,
            })

            setCategories((current) =>
                current.map((category) =>
                    category.id === categoryId
                        ? { ...category, ...updated }
                        : category
                )
            )

            cancelEditing()
            setSuccess('Category updated successfully.')
        } catch (err) {
            console.error('Failed to update category:', err)
            setError(
                err.response?.data?.message ||
                'Unable to update category.'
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

            let nextPage = page

            // If the last row on a page is removed, move to the previous page.
            if (categories.length === 1 && page > 0) {
                nextPage = page - 1
                setPage(nextPage)
            }

            const response = await getCategories(nextPage, 10)

            setCategories(response.data ?? [])
            setTotalPages(response.totalPages ?? 0)
            setTotalElements(response.totalElements ?? 0)

            setSuccess('Category deleted successfully.')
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
        <main className="admin-categories-page">
            <header className="admin-categories-heading">
                <span className="admin-eyebrow">
                    SHOPX ADMINISTRATION
                </span>
                <h1>Category management</h1>
                <p>Create and organize your store's categories.</p>
            </header>

            {error && (
                <div className="admin-order-alert admin-order-alert-error" role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className="admin-order-alert admin-order-alert-success" role="status">
                    {success}
                </div>
            )}

            <section className="admin-category-create">
                <h2>Create a category</h2>

                <form onSubmit={handleCreate}>
                    <label htmlFor="new-category-name">
                        Category name
                    </label>

                    <div className="admin-category-create-row">
                        <input
                            id="new-category-name"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="e.g. Home & Living"
                            maxLength={100}
                            required
                        />

                        <button type="submit" disabled={saving}>
                            {saving ? 'Saving...' : 'Create category'}
                        </button>
                    </div>
                </form>
            </section>

            <section className="admin-category-list">
                <div className="admin-category-list-heading">
                    <div>
                        <h2>All categories</h2>
                        <p>{totalElements} categories in your store</p>
                    </div>
                </div>

                <div className="admin-category-table-wrapper">
                    <table className="admin-category-table">
                        <thead>
                        <tr>
                            <th>ID</th>
                            <th>Category name</th>
                            <th>Actions</th>
                        </tr>
                        </thead>

                        <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="3" className="admin-table-message">
                                    Loading categories...
                                </td>
                            </tr>
                        )}

                        {!loading && categories.length === 0 && (
                            <tr>
                                <td colSpan="3" className="admin-table-message">
                                    No categories found.
                                </td>
                            </tr>
                        )}

                        {!loading && categories.map((category) => (
                            <tr key={category.id}>
                                <td>#{category.id}</td>

                                <td>
                                    {editingId === category.id ? (
                                        <input
                                            className="admin-category-edit-input"
                                            value={editingName}
                                            onChange={(event) =>
                                                setEditingName(event.target.value)
                                            }
                                            maxLength={100}
                                            aria-label="Edit category name"
                                        />
                                    ) : (
                                        <span className="admin-category-name">
                                                {category.name}
                                            </span>
                                    )}
                                </td>

                                <td>
                                    <div className="admin-category-actions">
                                        {editingId === category.id ? (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => handleUpdate(category.id)}
                                                    disabled={saving}
                                                >
                                                    {saving ? 'Saving...' : 'Save'}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-category-secondary"
                                                    onClick={cancelEditing}
                                                    disabled={saving}
                                                >
                                                    Cancel
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <button
                                                    type="button"
                                                    className="admin-category-secondary"
                                                    onClick={() => startEditing(category)}
                                                    disabled={deletingId !== null}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    type="button"
                                                    className="admin-category-delete"
                                                    onClick={() => handleDelete(category)}
                                                    disabled={deletingId === category.id}
                                                >
                                                    {deletingId === category.id
                                                        ? 'Deleting...'
                                                        : 'Delete'}
                                                </button>
                                            </>
                                        )}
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