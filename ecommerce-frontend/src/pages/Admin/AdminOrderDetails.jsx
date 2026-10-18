import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
    getAdminOrderById,
    updateAdminOrderStatus,
} from '../../services/orderService'

const NEXT_STATUSES = {
    CREATED: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['SHIPPED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
}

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
        ? value.toLowerCase()
            .replaceAll('_', ' ')
            .replace(/\b\w/g, (character) => character.toUpperCase())
        : 'Unknown'
}

function AdminOrderDetails() {
    const { orderId } = useParams()

    const [order, setOrder] = useState(null)
    const [selectedStatus, setSelectedStatus] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        let cancelled = false

        async function loadOrder() {
            setLoading(true)
            setError('')
            setSuccess('')
            setOrder(null)

            try {
                const response = await getAdminOrderById(orderId)

                if (cancelled) return

                setOrder(response)
                setSelectedStatus(response.status ?? '')
            } catch (err) {
                if (cancelled) return

                console.error('Failed to load admin order:', err)

                setError(
                    err.response?.status === 404
                        ? 'This order could not be found.'
                        : err.response?.data?.message ||
                        'Unable to load this order. Check your access and connection.'
                )
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadOrder()

        return () => {
            cancelled = true
        }
    }, [orderId])

    async function handleStatusUpdate() {
        if (
            !order ||
            !selectedStatus ||
            selectedStatus === order.status
        ) {
            return
        }

        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const updatedOrder = await updateAdminOrderStatus(
                order.orderId,
                selectedStatus
            )

            setOrder((current) => ({
                ...current,
                ...updatedOrder,
            }))

            setSelectedStatus(updatedOrder.status ?? selectedStatus)
            setSuccess('Order status updated successfully.')
        } catch (err) {
            console.error('Failed to update order status:', err)

            setError(
                err.response?.data?.message ||
                'Unable to update the order status. The requested transition may not be allowed.'
            )
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <main className="admin-order-details-page">
                <p className="admin-details-message">
                    Loading order details...
                </p>
            </main>
        )
    }

    if (!order) {
        return (
            <main className="admin-order-details-page">
                <Link to="/admin/orders" className="admin-details-back">
                    ← Back to orders
                </Link>

                <div className="admin-details-alert admin-details-alert-error">
                    {error || 'Order details are unavailable.'}
                </div>
            </main>
        )
    }

    const items = order.items ?? []
    const address = order.shippingAddress
    const payment = order.payment
    const nextStatuses = NEXT_STATUSES[order.status] ?? []

    return (
        <main className="admin-order-details-page">
            <Link to="/admin/orders" className="admin-details-back">
                ← Back to orders
            </Link>

            <header className="admin-details-heading">
                <div>
                    <span className="admin-details-eyebrow">
                        SHOPX ADMINISTRATION
                    </span>

                    <h1>Order #{order.orderId}</h1>

                    <p>Review the order, payment and delivery information.</p>
                </div>

                <span
                    className={`admin-details-status status-${String(
                        order.status ?? 'unknown'
                    ).toLowerCase()}`}
                >
                    {formatStatus(order.status)}
                </span>
            </header>

            {error && (
                <div
                    className="admin-details-alert admin-details-alert-error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {success && (
                <div
                    className="admin-details-alert admin-details-alert-success"
                    role="status"
                >
                    {success}
                </div>
            )}

            <section className="admin-details-summary">
                <article className="admin-details-card">
                    <span>Order date</span>
                    <strong>{formatDate(order.createdAt)}</strong>
                </article>

                <article className="admin-details-card">
                    <span>Total amount</span>
                    <strong>{formatCurrency(order.totalAmount)}</strong>
                </article>

                <article className="admin-details-card">
                    <span>Payment status</span>
                    <strong>
                        {formatStatus(payment?.status)}
                    </strong>
                </article>
            </section>

            <section className="admin-details-panel">
                <div className="admin-details-panel-heading">
                    <div>
                        <h2>Order items</h2>
                        <p>{items.length} product line(s) in this order</p>
                    </div>
                </div>

                {items.length === 0 ? (
                    <p className="admin-details-message">
                        No order items were returned for this order.
                    </p>
                ) : (
                    <div className="admin-details-table-wrap">
                        <table className="admin-details-table">
                            <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Unit price</th>
                                <th>Subtotal</th>
                            </tr>
                            </thead>

                            <tbody>
                            {items.map((item, index) => (
                                <tr key={item.id ?? `${item.productName}-${index}`}>
                                    <td className="admin-details-product-name">
                                        {item.productName ?? 'Product'}
                                    </td>

                                    <td>{item.quantity ?? 0}</td>

                                    <td>
                                        {formatCurrency(item.originalUnitPrice)}
                                    </td>

                                    <td>
                                        {formatCurrency(item.subtotal)}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="admin-details-total">
                    <span>Order total</span>
                    <strong>{formatCurrency(order.totalAmount)}</strong>
                </div>
            </section>

            <div className="admin-details-two-column">
                <section className="admin-details-panel">
                    <h2>Shipping address</h2>

                    {address ? (
                        <div className="admin-details-address">
                            <strong>{address.fullName ?? '—'}</strong>
                            <p>{address.mobileNumber ?? '—'}</p>
                            <p>{address.address ?? '—'}</p>
                            <p>
                                {[address.city, address.state]
                                    .filter(Boolean)
                                    .join(', ') || '—'}
                            </p>
                            <p>PIN code: {address.pincode ?? '—'}</p>
                        </div>
                    ) : (
                        <p className="admin-details-message">
                            Shipping address is unavailable.
                        </p>
                    )}
                </section>

                <section className="admin-details-panel">
                    <h2>Payment information</h2>

                    <dl className="admin-details-list">
                        <dt>Payment method</dt>
                        <dd>{formatStatus(payment?.paymentMethod)}</dd>

                        <dt>Payment status</dt>
                        <dd>{formatStatus(payment?.status)}</dd>

                        <dt>Gateway</dt>
                        <dd>{payment?.gateway || '—'}</dd>

                        <dt>Currency</dt>
                        <dd>{payment?.currency || '—'}</dd>

                        <dt>Payment amount</dt>
                        <dd>{formatCurrency(payment?.amount)}</dd>

                        <dt>Gateway order ID</dt>
                        <dd className="admin-details-reference">
                            {payment?.gatewayOrderId || '—'}
                        </dd>

                        <dt>Gateway payment ID</dt>
                        <dd className="admin-details-reference">
                            {payment?.gatewayPaymentId || '—'}
                        </dd>
                    </dl>
                </section>
            </div>

            <section className="admin-details-panel admin-details-status-panel">
                <div>
                    <h2>Manage order status</h2>
                    <p>
                        Only valid next statuses are offered for the current order.
                    </p>
                </div>

                {nextStatuses.length > 0 ? (
                    <div className="admin-details-status-controls">
                        <label>
                            New status
                            <select
                                value={selectedStatus}
                                onChange={(event) =>
                                    setSelectedStatus(event.target.value)
                                }
                                disabled={saving}
                            >
                                <option value={order.status}>
                                    {formatStatus(order.status)} (current)
                                </option>

                                {nextStatuses.map((status) => (
                                    <option value={status} key={status}>
                                        {formatStatus(status)}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <button
                            type="button"
                            onClick={handleStatusUpdate}
                            disabled={
                                saving ||
                                !selectedStatus ||
                                selectedStatus === order.status
                            }
                        >
                            {saving ? 'Updating...' : 'Update status'}
                        </button>
                    </div>
                ) : (
                    <p className="admin-details-message">
                        This order has reached a final status. No further status changes are available.
                    </p>
                )}
            </section>
        </main>
    )
}

export default AdminOrderDetails