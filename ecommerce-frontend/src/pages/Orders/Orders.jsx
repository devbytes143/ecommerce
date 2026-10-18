import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { cancelOrder, getOrders } from '../../services/orderService'

function formatDate(dateValue) {
    if (!dateValue) return 'Date unavailable'

    return new Date(dateValue).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

function formatPrice(amount) {
    return `₹${Number(amount ?? 0).toLocaleString('en-IN', {
        maximumFractionDigits: 2,
    })}`
}

function getStatusClass(status) {
    return String(status ?? 'UNKNOWN').toLowerCase().replaceAll('_', '-')
}

function Orders() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [page, setPage] = useState(0)
    const [pageInfo, setPageInfo] = useState({
        currentPage: 0,
        totalPages: 0,
        totalElements: 0,
    })
    const [cancellingId, setCancellingId] = useState(null)

    const loadOrders = async (pageNumber = page) => {
        setLoading(true)
        setError('')

        try {
            const response = await getOrders(pageNumber, 10)

            setOrders(response.data ?? [])
            setPageInfo({
                currentPage: response.currentPage ?? pageNumber,
                totalPages: response.totalPages ?? 0,
                totalElements: response.totalElements ?? 0,
            })
        } catch (err) {
            console.error('Unable to load orders:', err)
            setError(
                err.response?.data?.message ||
                'Unable to load your orders. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadOrders(page)
    }, [page])

    const handleCancelOrder = async (orderId) => {
        const confirmed = window.confirm(
            `Are you sure you want to cancel order #${orderId}?`
        )

        if (!confirmed) return

        setCancellingId(orderId)
        setError('')

        try {
            await cancelOrder(orderId)
            await loadOrders(page)
        } catch (err) {
            console.error('Unable to cancel order:', err)
            setError(
                err.response?.data?.message ||
                'Unable to cancel this order. It may no longer be eligible for cancellation.'
            )
        } finally {
            setCancellingId(null)
        }
    }

    if (loading) {
        return (
            <main className="orders-page">
                <div className="orders-container">
                    <div className="orders-loading">
                        <span className="orders-spinner" />
                        <p>Loading your orders...</p>
                    </div>
                </div>
            </main>
        )
    }

    return (
        <main className="orders-page">
            <div className="orders-container">
                <header className="orders-header">
                    <div>
                        <p className="orders-eyebrow">YOUR SHOPX ACCOUNT</p>
                        <h1>My Orders</h1>
                        <p className="orders-subtitle">
                            Track your purchases and revisit the things you love.
                        </p>
                    </div>

                    <Link to="/products" className="orders-shop-button">
                        Continue Shopping
                    </Link>
                </header>

                {error && (
                    <div className="orders-error" role="alert">
                        <p>{error}</p>
                        <button onClick={() => loadOrders(page)}>
                            Try Again
                        </button>
                    </div>
                )}

                {orders.length === 0 && !error ? (
                    <section className="orders-empty">
                        <div className="orders-empty-icon">▤</div>
                        <h2>No orders yet</h2>
                        <p>
                            Your next great find is waiting. Explore ShopX
                            and your orders will appear here.
                        </p>
                        <Link to="/products" className="orders-shop-button">
                            Explore Products
                        </Link>
                    </section>
                ) : (
                    <>
                        <div className="orders-results">
                            <p>
                                {pageInfo.totalElements} {pageInfo.totalElements === 1
                                ? 'order'
                                : 'orders'}
                            </p>
                            <span>Most recent orders first</span>
                        </div>

                        <div className="orders-list">
                            {orders.map((order) => {
                                const payment = order.payment
                                const canCancel = order.status === 'CREATED'

                                return (
                                    <article className="order-card" key={order.orderId}>
                                        <div className="order-card-header">
                                            <div>
                                                <p className="order-number">
                                                    Order #{order.orderId}
                                                </p>
                                                <p className="order-date">
                                                    Placed on {formatDate(order.createdAt)}
                                                </p>
                                            </div>

                                            <div className="order-status-group">
                                                <span
                                                    className={`order-status order-status-${getStatusClass(order.status)}`}
                                                >
                                                    {String(order.status ?? 'UNKNOWN').replaceAll('_', ' ')}
                                                </span>
                                                <span
                                                    className={`payment-status payment-status-${getStatusClass(payment?.status)}`}
                                                >
                                                    Payment: {String(payment?.status ?? 'UNKNOWN').replaceAll('_', ' ')}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="order-card-body">
                                            <div className="order-items-preview">
                                                {order.items?.map((item) => (
                                                    <div
                                                        className="order-item-preview"
                                                        key={item.productId}
                                                    >
                                                        <div className="order-item-image">
                                                            <span>SHOPX</span>
                                                        </div>

                                                        <div className="order-item-info">
                                                            <h3>{item.productName}</h3>
                                                            <p>
                                                                Qty: {item.quantity}
                                                                {' · '}
                                                                {formatPrice(item.unitPrice)} each
                                                            </p>
                                                        </div>

                                                        <strong className="order-item-subtotal">
                                                            {formatPrice(item.subtotal)}
                                                        </strong>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="order-card-summary">
                                                <div>
                                                    <p className="order-summary-label">
                                                        Total amount
                                                    </p>
                                                    <p className="order-total">
                                                        {formatPrice(order.totalAmount)}
                                                    </p>
                                                    <p className="order-payment-method">
                                                        {payment?.paymentMethod === 'COD'
                                                            ? 'Cash on Delivery'
                                                            : payment?.paymentMethod === 'ONLINE'
                                                                ? 'Online payment'
                                                                : payment?.paymentMethod ?? 'Payment method unavailable'}
                                                    </p>
                                                </div>

                                                <div className="order-card-actions">
                                                    <Link
                                                        to={`/orders/${order.orderId}`}
                                                        className="order-details-button"
                                                    >
                                                        View Details
                                                    </Link>

                                                    {canCancel && (
                                                        <button
                                                            className="order-cancel-button"
                                                            disabled={cancellingId === order.orderId}
                                                            onClick={() => handleCancelOrder(order.orderId)}
                                                        >
                                                            {cancellingId === order.orderId
                                                                ? 'Cancelling...'
                                                                : 'Cancel Order'}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                )
                            })}
                        </div>

                        {pageInfo.totalPages > 1 && (
                            <nav className="orders-pagination" aria-label="Orders pages">
                                <button
                                    disabled={pageInfo.currentPage <= 0}
                                    onClick={() => setPage((current) => current - 1)}
                                >
                                    Previous
                                </button>

                                <span>
                                    Page {pageInfo.currentPage + 1} of {pageInfo.totalPages}
                                </span>

                                <button
                                    disabled={pageInfo.currentPage >= pageInfo.totalPages - 1}
                                    onClick={() => setPage((current) => current + 1)}
                                >
                                    Next
                                </button>
                            </nav>
                        )}
                    </>
                )}
            </div>
        </main>
    )
}

export default Orders