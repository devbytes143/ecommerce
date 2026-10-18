import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getAdminDashboardData } from '../../services/adminDashboardService'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
})

function formatCurrency(amount) {
    if (amount == null || Number.isNaN(Number(amount))) return '—'
    return currencyFormatter.format(Number(amount))
}

function formatDate(value) {
    if (!value) return '—'

    const date = new Date(value)

    return Number.isNaN(date.getTime())
        ? '—'
        : dateFormatter.format(date)
}

function formatStatus(status) {
    if (!status) return 'Unknown'

    return String(status)
        .toLowerCase()
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (character) => character.toUpperCase())
}

function AdminDashboard() {
    const { user } = useAuth()

    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    async function loadDashboard() {
        setLoading(true)
        setError('')

        try {
            const data = await getAdminDashboardData()
            setDashboard(data)
        } catch (err) {
            console.error('Failed to load admin dashboard:', err)
            setError(
                'Unable to load dashboard data. Check your connection and try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadDashboard()
    }, [])

    const cards = [
        {
            title: 'Categories',
            value: dashboard?.totalCategories,
            icon: '▤',
            description: 'Store categories',
            format: 'number',
            link: '/admin/categories',
        },
        {
            title: 'Total Products',
            value: dashboard?.totalProducts,
            icon: '▦',
            description: 'Products in your catalog',
            format: 'number',
            link: '/admin/products',
        },
        {
            title: 'Total Orders',
            value: dashboard?.totalOrders,
            icon: '↗',
            description: 'Orders across customers',
            format: 'number',
            link: '/admin/orders',
        },
        {
            title: 'Cancelled Orders',
            value: dashboard?.cancelledOrders,
            icon: '×',
            description: 'Orders marked cancelled',
            format: 'number',
        },
        {
            title: 'Successful Payments',
            value: dashboard?.successfulPayments,
            icon: '✓',
            description: 'Orders with paid payments',
            format: 'number',
        },
        {
            title: 'Pending Payments',
            value: dashboard?.pendingPayments,
            icon: '◷',
            description: 'Awaiting payment',
            format: 'number',
        },
        {
            title: 'Gross Paid Revenue',
            value: dashboard?.grossPaidRevenue,
            icon: '₹',
            description: 'Payments with PAID status',
            format: 'currency',
        },
    ]

    const chartDays = dashboard?.lastSevenDays ?? []
    const maxChartAmount = Math.max(
        ...chartDays.map((day) => day.amount),
        0
    )

    return (
        <main className="admin-dashboard">
            <section className="admin-welcome">
                <div>
                    <span className="admin-eyebrow">
                        SHOPX ADMINISTRATION
                    </span>
                    <h1>Dashboard</h1>
                    <p>
                        Welcome back,{' '}
                        {user?.firstName || user?.userName || 'Admin'}.
                        Here's your store overview.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-refresh-button"
                    onClick={loadDashboard}
                    disabled={loading}
                >
                    {loading ? 'Refreshing...' : '↻ Refresh data'}
                </button>
            </section>

            {error && (
                <div className="admin-error" role="alert">
                    <p>{error}</p>
                    <button type="button" onClick={loadDashboard}>
                        Try again
                    </button>
                </div>
            )}

            {/*<section className="admin-summary" aria-label="Store statistics"*/}
            {/*>*/}
            {/*    {cards.map((card) => (*/}
            {/*        <article className="admin-summary-card" key={card.title}>*/}
            {/*            <div className="admin-card-top">*/}
            {/*                <span>{card.title}</span>*/}
            {/*                <span className="admin-summary-icon">{card.icon}</span>*/}
            {/*            </div>*/}

            {/*            <h2>*/}
            {/*                {loading*/}
            {/*                    ? '...'*/}
            {/*                    : dashboard*/}
            {/*                        ? card.format === 'currency'*/}
            {/*                            ? formatCurrency(card.value)*/}
            {/*                            : Number(card.value ?? 0).toLocaleString('en-IN')*/}
            {/*                        : '—'}*/}
            {/*            </h2>*/}

            {/*            <p>{card.description}</p>*/}
            {/*        </article>*/}
            {/*    ))}*/}
            {/*</section>*/}

            <section className="admin-summary" aria-label="Store statistics">
                {cards.map((card) => {
                    const cardContent = (
                        <>
                            <div className="admin-card-top">
                                <span>{card.title}</span>
                                <span className="admin-summary-icon">{card.icon}</span>
                            </div>
                            <h2>
                                {loading
                                    ? '...'
                                    : dashboard
                                        ? card.format === 'currency'
                                            ? formatCurrency(card.value)
                                            : Number(card.value ?? 0).toLocaleString('en-IN')
                                        : '—'}
                            </h2>
                            <p>{card.description}</p>
                        </>
                    )

                    return card.link ? (
                        <Link
                            to={card.link}
                            className="admin-summary-card admin-summary-card-link"
                            key={card.title}
                            style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                        >
                            {cardContent}
                        </Link>
                    ) : (
                        <article className="admin-summary-card" key={card.title}>
                            {cardContent}
                        </article>
                    )
                })}
            </section>

            <section className="admin-panel">
                <div className="admin-section-heading">
                    <div>
                        <h2>Paid order value</h2>
                        <p>
                            Last seven days, grouped by order creation date.
                        </p>
                    </div>
                </div>

                {loading ? (
                    <p className="admin-chart-message">Loading analytics...</p>
                ) : !dashboard ? (
                    <p className="admin-chart-message">
                        Analytics are unavailable.
                    </p>
                ) : (
                    <div className="admin-chart">
                        {chartDays.map((day) => {
                            const height = maxChartAmount > 0
                                ? (day.amount / maxChartAmount) * 100
                                : 0

                            return (
                                <div className="admin-chart-column" key={day.key}>
                                    <span className="admin-chart-value">
                                        {formatCurrency(day.amount)}
                                    </span>

                                    <div className="admin-chart-track">
                                        <div
                                            className="admin-chart-bar"
                                            style={{
                                                height: `${height}%`,
                                                minHeight: day.amount > 0 ? '5px' : '0',
                                            }}
                                            title={`${day.label}: ${formatCurrency(day.amount)}`}
                                        />
                                    </div>

                                    <span className="admin-chart-label">
                                        {day.label}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                )}

                <p className="admin-chart-note">
                    This chart uses payment amounts for orders created on each
                    date. It is not a payment-date report or net revenue after
                    refunds.
                </p>
            </section>

            <section className="admin-management">
                <div className="admin-section-heading">
                    <div>
                        <h2>Recent orders</h2>
                        <p>Latest orders across your store.</p>
                    </div>

                    <span className="admin-record-count">
                        {dashboard
                            ? `${dashboard.recentOrders.length} shown`
                            : ''}
                    </span>
                </div>

                <div className="admin-table-container">
                    <table className="admin-orders-table">
                        <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Order status</th>
                            <th>Payment</th>
                            <th>Details</th>
                        </tr>
                        </thead>

                        <tbody>
                        {loading && (
                            <tr>
                                <td colSpan="6" className="admin-table-message">
                                    Loading recent orders...
                                </td>
                            </tr>
                        )}

                        {!loading && !error &&
                            dashboard?.recentOrders.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="admin-table-message">
                                        No orders have been placed yet.
                                    </td>
                                </tr>
                            )}

                        {!loading && dashboard?.recentOrders.map((order) => (
                            <tr key={order.orderId}>
                                <td className="admin-order-id">
                                    #{order.orderId}
                                </td>

                                <td>{formatDate(order.createdAt)}</td>

                                <td className="admin-order-amount">
                                    {formatCurrency(order.totalAmount)}
                                </td>

                                <td>
                                        <span className={`admin-status admin-status-${String(
                                            order.status ?? 'unknown'
                                        ).toLowerCase()}`}>
                                            {formatStatus(order.status)}
                                        </span>
                                </td>

                                <td>
                                        <span className={`admin-status admin-status-${String(
                                            order.payment?.status ?? 'unknown'
                                        ).toLowerCase()}`}>
                                            {formatStatus(order.payment?.status)}
                                        </span>
                                </td>

                                <td>
                                    <Link
                                        className="admin-view-link"
                                        to={`/admin/orders/${order.orderId}`}
                                    >
                                        View
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <p className="admin-table-note">
                    The View link uses the existing customer order route for
                    now. We'll add a dedicated admin order-details page next.
                </p>
            </section>
        </main>
    )
}

export default AdminDashboard