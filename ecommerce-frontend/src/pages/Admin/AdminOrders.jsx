import { useEffect, useState } from 'react'
import {
    getAdminOrders,
    updateAdminOrderStatus,
} from '../../services/orderService'
import { Link } from 'react-router-dom'

const ORDER_STATUSES = [
    'CREATED',
    'CONFIRMED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
]

const PAYMENT_STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED']

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
})

function formatCurrency(value) {
    return currencyFormatter.format(Number(value ?? 0))
}

function formatDate(value) {
    if (!value) return '—'

    const date = new Date(value)

    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
}

function formatStatus(value) {
    return value
        ? value.toLowerCase().replaceAll('_', ' ')
            .replace(/\b\w/g, (character) => character.toUpperCase())
        : 'Unknown'
}

function AdminOrders() {
    const [orders, setOrders] = useState([])
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [totalElements, setTotalElements] = useState(0)

    const [statusInput, setStatusInput] = useState('')
    const [emailInput, setEmailInput] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [appliedEmail, setAppliedEmail] = useState('')

    const [draftStatuses, setDraftStatuses] = useState({})
    const [loading, setLoading] = useState(true)
    const [savingId, setSavingId] = useState(null)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        let cancelled = false

        async function loadOrders() {
            setLoading(true)
            setError('')
            setSuccess('')

            const filters = {}

            if (statusFilter) filters.status = statusFilter
            if (appliedEmail) filters.email = appliedEmail

            try {
                const response = await getAdminOrders(page, 10, filters)

                if (cancelled) return

                setOrders(response.data ?? [])
                setTotalPages(response.totalPages ?? 0)
                setTotalElements(response.totalElements ?? 0)
                setDraftStatuses({})
            } catch (err) {
                if (cancelled) return

                console.error('Failed to load admin orders:', err)
                setError(
                    'Unable to load orders. Check your access and connection, then retry.'
                )
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadOrders()

        return () => {
            cancelled = true
        }
    }, [page, statusFilter, appliedEmail])

    function applyFilters(event) {
        event.preventDefault()
        setPage(0)
        setStatusFilter(statusInput)
        setAppliedEmail(emailInput.trim())
    }

    function clearFilters() {
        setStatusInput('')
        setEmailInput('')
        setStatusFilter('')
        setAppliedEmail('')
        setPage(0)
    }

    async function saveStatus(order) {
        const nextStatus = draftStatuses[order.orderId] ?? order.status

        if (!nextStatus || nextStatus === order.status) return

        setSavingId(order.orderId)
        setError('')
        setSuccess('')

        try {
            const updatedOrder = await updateAdminOrderStatus(
                order.orderId,
                nextStatus
            )

            setOrders((current) =>
                current.map((item) =>
                    item.orderId === order.orderId
                        ? { ...item, ...updatedOrder }
                        : item
                )
            )

            setDraftStatuses((current) => {
                const next = { ...current }
                delete next[order.orderId]
                return next
            })

            setSuccess(`Order #${order.orderId} status updated successfully.`)
        } catch (err) {
            console.error('Failed to update order status:', err)

            const message = err.response?.data?.message
            setError(
                message ||
                `Could not update order #${order.orderId}. The backend may reject this status transition.`
            )
        } finally {
            setSavingId(null)
        }
    }

    return (
        <main className="admin-orders-page">
            <div className="admin-orders-heading">
                <div>
                    <span className="admin-eyebrow">
                        SHOPX ADMINISTRATION
                    </span>
                    <h1>Order management</h1>
                    <p>Review customer orders and update their statuses.</p>
                </div>
            </div>

            <form className="admin-order-filters" onSubmit={applyFilters}>
                <label>
                    Order status
                    <select
                        value={statusInput}
                        onChange={(event) => setStatusInput(event.target.value)}
                    >
                        <option value="">All statuses</option>
                        {ORDER_STATUSES.map((status) => (
                            <option value={status} key={status}>
                                {formatStatus(status)}
                            </option>
                        ))}
                    </select>
                </label>

                <label>
                    Customer email
                    <input
                        type="email"
                        value={emailInput}
                        onChange={(event) => setEmailInput(event.target.value)}
                        placeholder="customer@example.com"
                    />
                </label>

                <div className="admin-filter-actions">
                    <button type="submit">Apply filters</button>
                    <button type="button" className="admin-clear-button" onClick={clearFilters}>
                        Clear
                    </button>
                </div>
            </form>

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

            <section className="admin-order-list-panel">
                <div className="admin-order-list-heading">
                    <h2>All orders</h2>
                    <span>
                        {totalElements.toLocaleString('en-IN')} total
                    </span>
                </div>

                <div className="admin-table-container">
                    <table className="admin-orders-table admin-manage-orders-table">
                        <thead>
                        <tr>
                            <th>Order</th>
                            <th>Date</th>
                            <th>Items</th>
                            <th>Amount</th>
                            <th>Payment</th>
                            <th>Order status</th>
                            <th>Update status</th>
                            <th>Details</th>
                        </tr>
                        </thead>

                        <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="7" className="admin-table-message">
                                    Loading orders...
                                </td>
                            </tr>
                        )}

                        {!loading && !error && orders.length === 0 && (
                            <tr>
                                <td colSpan="7" className="admin-table-message">
                                    No orders match these filters.
                                </td>
                            </tr>
                        )}

                        {!loading && orders.map((order) => {
                            const selectedStatus =
                                draftStatuses[order.orderId] ?? order.status

                            return (
                                <tr key={order.orderId}>
                                    <td className="admin-order-id">
                                        #{order.orderId}
                                    </td>

                                    <td>{formatDate(order.createdAt)}</td>

                                    <td>{order.items?.length ?? 0}</td>

                                    <td className="admin-order-amount">
                                        {formatCurrency(order.totalAmount)}
                                    </td>

                                    <td>
                                            <span className={`admin-status admin-status-${String(
                                                order.payment?.status ?? 'unknown'
                                            ).toLowerCase()}`}>
                                                {formatStatus(order.payment?.status)}
                                            </span>
                                    </td>

                                    <td>
                                            <span className={`admin-status admin-status-${String(
                                                order.status ?? 'unknown'
                                            ).toLowerCase()}`}>
                                                {formatStatus(order.status)}
                                            </span>
                                    </td>

                                    <td>
                                        <div className="admin-status-editor">
                                            <select
                                                aria-label={`New status for order ${order.orderId}`}
                                                value={selectedStatus ?? ''}
                                                onChange={(event) =>
                                                    setDraftStatuses((current) => ({
                                                        ...current,
                                                        [order.orderId]: event.target.value,
                                                    }))
                                                }
                                                disabled={savingId === order.orderId}
                                            >
                                                {ORDER_STATUSES.map((status) => (
                                                    <option value={status} key={status}>
                                                        {formatStatus(status)}
                                                    </option>
                                                ))}
                                            </select>

                                            <button
                                                type="button"
                                                onClick={() => saveStatus(order)}
                                                disabled={
                                                    savingId === order.orderId ||
                                                    selectedStatus === order.status
                                                }
                                            >
                                                {savingId === order.orderId
                                                    ? 'Saving...'
                                                    : 'Save'}
                                            </button>
                                        </div>
                                    </td>

                                    <td>
                                        <Link
                                            to={`/admin/orders/${order.orderId}`}
                                            className="admin-order-details-link"
                                        >
                                            View details →
                                        </Link>
                                    </td>
                                </tr>
                            )
                        })}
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

export default AdminOrders