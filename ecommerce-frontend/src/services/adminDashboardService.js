
import { getProducts } from './productService'
import { getCategories } from './categoryService'
import { getAdminOrders } from './orderService'

const PAGE_SIZE = 100

async function getAllAdminOrders() {
    const firstPage = await getAdminOrders(0, PAGE_SIZE)
    const orders = [...(firstPage.data ?? [])]

    const remainingPages = []

    for (let page = 1; page < firstPage.totalPages; page += 1) {
        remainingPages.push(page)
    }

    const otherPages = await Promise.all(
        remainingPages.map((page) => getAdminOrders(page, PAGE_SIZE))
    )

    for (const page of otherPages) {
        orders.push(...(page.data ?? []))
    }

    return {
        orders,
        totalElements: firstPage.totalElements,
    }
}

function buildLastSevenDays(orders) {
    const days = []

    for (let offset = 6; offset >= 0; offset -= 1) {
        const date = new Date()
        date.setHours(0, 0, 0, 0)
        date.setDate(date.getDate() - offset)

        const key = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, '0'),
            String(date.getDate()).padStart(2, '0'),
        ].join('-')

        days.push({
            key,
            label: new Intl.DateTimeFormat('en-IN', {
                day: 'numeric',
                month: 'short',
            }).format(date),
            amount: 0,
        })
    }

    const dayLookup = new Map(days.map((day) => [day.key, day]))

    for (const order of orders) {
        if (order.payment?.status !== 'PAID' || !order.createdAt) {
            continue
        }

        // LocalDateTime returned by Spring Boot has no timezone suffix.
        const key = String(order.createdAt).slice(0, 10)
        const day = dayLookup.get(key)

        if (day) {
            day.amount += Number(order.payment.amount ?? 0)
        }
    }

    return days
}

export async function getAdminDashboardData() {
    const [products, categories, orderResult] = await Promise.all([
        getProducts(),
        getCategories(),
        getAllAdminOrders(),
    ])

    const { orders, totalElements } = orderResult

    const paidOrders = orders.filter(
        (order) => order.payment?.status === 'PAID'
    )

    const pendingPayments = orders.filter(
        (order) => order.payment?.status === 'PENDING'
    ).length

    const cancelledOrders = orders.filter(
        (order) => order.status === 'CANCELLED'
    ).length

    const grossPaidRevenue = paidOrders.reduce(
        (total, order) => total + Number(order.payment?.amount ?? 0),
        0
    )

    return {
        totalProducts: products.totalElements,
        totalCategories: categories.totalElements,
        totalOrders: totalElements,
        cancelledOrders,
        grossPaidRevenue,
        successfulPayments: paidOrders.length,
        pendingPayments,
        lastSevenDays: buildLastSevenDays(orders),
        recentOrders: orders.slice(0, 25),
    }
}