import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
    cancelOrder,
    getOrderById,
} from '../../services/orderService'

const orderSteps = [
    'CREATED',
    'CONFIRMED',
    'SHIPPED',
    'DELIVERED',
]

function formatPrice(amount) {
    return `₹${Number(amount ?? 0).toLocaleString('en-IN', {
        maximumFractionDigits: 2,
    })}`
}

function formatDate(dateValue) {
    if (!dateValue) return 'Unavailable'

    return new Date(dateValue).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    })
}

function formatStatus(status) {
    return String(status ?? 'UNKNOWN').replaceAll('_', ' ')
}

function getStatusClass(status) {
    return String(status ?? 'unknown').toLowerCase().replaceAll('_', '-')
}

function OrderDetails() {
    const { orderId } = useParams()

    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [cancelling, setCancelling] = useState(false)

    const loadOrder = async () => {
        setLoading(true)
        setError('')

        try {
            const response = await getOrderById(orderId)
            setOrder(response)
        } catch (err) {
            console.error('Unable to load order:', err)

            if (err.response?.status === 404) {
                setError('We could not find this order.')
            } else {
                setError(
                    err.response?.data?.message ||
                    'Unable to load order details. Please try again.'
                )
            }
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadOrder()
    }, [orderId])

    const handleCancelOrder = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to cancel order #${orderId}?`
        )

        if (!confirmed) return

        setCancelling(true)
        setError('')

        try {
            await cancelOrder(orderId)
            await loadOrder()
        } catch (err) {
            console.error('Unable to cancel order:', err)
            setError(
                err.response?.data?.message ||
                'This order could not be cancelled. It may no longer be eligible.'
            )
        } finally {
            setCancelling(false)
        }
    }

    if (loading) {
        return (
            <main className="order-details-page">
                <div className="order-details-container">
                    <div className="order-details-loading">
                        <span className="order-details-spinner" />
                        <p>Loading order details...</p>
                    </div>
                </div>
            </main>
        )
    }

    if (error && !order) {
        return (
            <main className="order-details-page">
                <div className="order-details-container">
                    <div className="order-details-message">
                        <div className="order-details-message-icon">!</div>
                        <h1>Order unavailable</h1>
                        <p>{error}</p>
                        <Link to="/orders" className="order-details-primary-button">
                            Back to My Orders
                        </Link>
                    </div>
                </div>
            </main>
        )
    }

    if (!order) return null

    const payment = order.payment
    const shipping = order.shippingAddress
    const isCancelled = order.status === 'CANCELLED'
    const canCancel = order.status === 'CREATED'
    const currentStep = orderSteps.indexOf(order.status)

    return (
        <main className="order-details-page">
            <div className="order-details-container">
                <Link to="/orders" className="order-details-back-link">
                    ← Back to My Orders
                </Link>

                <header className="order-details-header">
                    <div>
                        <p className="order-details-eyebrow">ORDER INFORMATION</p>
                        <h1>Order #{order.orderId}</h1>
                        <p className="order-details-date">Placed on {formatDate(order.createdAt)}</p>
                    </div>

                    <span className={`order-details-status order-details-status-${getStatusClass(order.status)}`}>
                        {formatStatus(order.status)}
                    </span>
                </header>

                {error && (
                    <div className="order-details-error" role="alert">
                        {error}
                    </div>
                )}

                {isCancelled ? (
                    <section className="order-cancelled-banner">
                        <strong>This order has been cancelled.</strong>
                        <p>If you have questions about a payment or refund, please contact support.</p>
                    </section>
                ) : (
                    <section className="order-progress-card">
                        <h2>Order progress</h2>

                        {currentStep === -1 ? (
                            <p className="order-progress-note">
                                Current status: {formatStatus(order.status)}
                            </p>
                        ) : (
                            <div className="order-progress-track">
                                {orderSteps.map((step, index) => {
                                    const isComplete = index <= currentStep

                                    return (
                                        <div
                                            className={`order-progress-step ${isComplete ? 'is-complete' : ''}`}
                                            key={step}
                                        >
                                            <div className="order-progress-marker">
                                                {isComplete ? '✓' : index + 1}
                                            </div>
                                            <span>{formatStatus(step)}</span>
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        <p className="order-progress-note">
                            Order status updates are based on the latest information from ShopX.
                        </p>
                    </section>
                )}

                <div className="order-details-layout">
                    <div className="order-details-main">
                        <section className="order-details-card">
                            <div className="order-details-card-heading">
                                <div>
                                    <p className="order-details-section-label">YOUR PURCHASE</p>
                                    <h2>Items ordered</h2>
                                </div>
                                <span className="order-details-item-count">
                                    {order.items?.length ?? 0}{' '}
                                    {(order.items?.length ?? 0) === 1 ? 'item' : 'items'}
                                </span>
                            </div>

                            <div className="order-details-items">
                                {order.items?.map((item, index) => (
                                    <div
                                        className="order-details-item"
                                        key={`${item.productId}-${index}`}
                                    >
                                        <div className="order-details-item-image">
                                            <span>SHOPX</span>
                                        </div>

                                        <div className="order-details-item-info">
                                            <h3>{item.productName}</h3>
                                            <p>Product ID: {item.productId}</p>
                                            <p>Quantity: {item.quantity}</p>
                                            <p>Unit price: {formatPrice(item.unitPrice)}</p>
                                        </div>

                                        <strong className="order-details-item-subtotal">
                                            {formatPrice(item.subtotal)}
                                        </strong>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="order-details-card">
                            <div className="order-details-card-heading">
                                <div>
                                    <p className="order-details-section-label">DELIVERY</p>
                                    <h2>Shipping address</h2>
                                </div>
                                <span className="order-details-address-icon">⌖</span>
                            </div>

                            {shipping ? (
                                <div className="order-shipping-address">
                                    <strong>{shipping.fullName}</strong>
                                    <p>{shipping.address}</p>
                                    <p>
                                        {shipping.city}, {shipping.state} — {shipping.pincode}
                                    </p>
                                    <p>Mobile: {shipping.mobileNumber}</p>
                                </div>
                            ) : (
                                <p className="order-details-muted">
                                    Shipping address is unavailable.
                                </p>
                            )}
                        </section>

                        <section className="order-details-card">
                            <div className="order-details-card-heading">
                                <div>
                                    <p className="order-details-section-label">TRANSACTION</p>
                                    <h2>Payment information</h2>
                                </div>
                            </div>

                            <div className="order-payment-details">
                                <div>
                                    <span>Payment method</span>
                                    <strong>
                                        {payment?.paymentMethod === 'COD'
                                            ? 'Cash on Delivery'
                                            : payment?.paymentMethod === 'ONLINE'
                                                ? 'Online payment'
                                                : payment?.paymentMethod ?? 'Unavailable'}
                                    </strong>
                                </div>

                                <div>
                                    <span>Payment status</span>
                                    <strong
                                        className={`order-details-payment-status order-details-payment-${getStatusClass(payment?.status)}`}
                                    >
                                        {formatStatus(payment?.status)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Payment ID</span>
                                    <strong>{payment?.paymentId ?? 'Unavailable'}</strong>
                                </div>

                                {payment?.gatewayPaymentId && (
                                    <div>
                                        <span>Gateway payment reference</span>
                                        <strong className="order-gateway-reference">
                                            {payment.gatewayPaymentId}
                                        </strong>
                                    </div>
                                )}
                            </div>
                        </section>
                    </div>

                    <aside className="order-details-sidebar">
                        <section className="order-details-card order-cost-card">
                            <h2>Order summary</h2>

                            <div className="order-cost-row">
                                <span>Items ({order.items?.length ?? 0})</span>
                                <span>
                                    {formatPrice(
                                        order.items?.reduce(
                                            (total, item) => total + Number(item.subtotal ?? 0),
                                            0
                                        )
                                    )}
                                </span>
                            </div>

                            <div className="order-cost-divider" />

                            <div className="order-cost-total">
                                <span>Total amount</span>
                                <strong>{formatPrice(order.totalAmount)}</strong>
                            </div>

                            <p className="order-cost-note">
                                Payment: {formatStatus(payment?.status)}
                            </p>

                            {canCancel && (
                                <button
                                    className="order-details-cancel-button"
                                    onClick={handleCancelOrder}
                                    disabled={cancelling}
                                >
                                    {cancelling ? 'Cancelling...' : 'Cancel Order'}
                                </button>
                            )}

                            <Link
                                to="/products"
                                className="order-details-continue-button"
                            >
                                Continue Shopping
                            </Link>
                        </section>

                        <div className="order-details-help">
                            <strong>Need help?</strong>
                            <p>Keep your order number handy if you need assistance with this purchase.</p>
                            <span>Order #{order.orderId}</span>
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    )
}

export default OrderDetails