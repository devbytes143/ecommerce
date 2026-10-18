import { Link, useLocation } from 'react-router-dom'


function OrderConfirmation() {

    const location = useLocation()

    const order = location.state?.order


    if (!order) {

        return (

            <main className="order-confirmation-page">

                <div className="order-confirmation-empty">

                    <h1>
                        Order information unavailable
                    </h1>

                    <p>
                        We could not find the order details.
                    </p>

                    <Link
                        to="/orders"
                        className="confirmation-button"
                    >
                        Go to My Orders
                    </Link>

                </div>

            </main>
        )
    }


    const orderId =
        order.orderId ??
        order.id


    const orderedItems =
        order.items ??
        order.orderItems ??
        []


    const totalAmount =
        Number(order.totalAmount ?? 0)


    const paymentStatus =
        order.paymentStatus ??
        order.payment?.status


    const paymentMethod =
        order.paymentMethod ??
        order.payment?.paymentMethod


    const isPaid =
        paymentStatus === 'PAID'


    return (

        <main className="order-confirmation-page">

            <div className="order-confirmation-container">


                {/* SUCCESS */}

                <div className="confirmation-success">

                    <div className="confirmation-success-icon">
                        ✓
                    </div>

                    <p className="section-eyebrow">
                        ORDER CONFIRMED
                    </p>

                    <h1>
                        Thank You for Your Order!
                    </h1>

                    <p>
                        Your order has been successfully placed.
                    </p>

                </div>


                {/* ORDER ID */}

                <div className="confirmation-order-id">

                    <span>
                        Order ID
                    </span>

                    <strong>
                        #{orderId}
                    </strong>

                </div>


                <div className="confirmation-content">


                    {/* SHIPPING */}

                    <section className="confirmation-card">

                        <div className="confirmation-card-header">

                            <h2>
                                Shipping Information
                            </h2>

                        </div>


                        <div className="confirmation-shipping">

                            <p>
                                <strong>
                                    {order.shippingAddress?.fullName}
                                </strong>
                            </p>

                            <p>
                                {order.shippingAddress?.mobileNumber}
                            </p>

                            <p>
                                {order.shippingAddress?.address}
                            </p>

                            <p>
                                {order.shippingAddress?.city},
                                {' '}
                                {order.shippingAddress?.state}
                            </p>

                            <p>
                                {order.shippingAddress?.pincode}
                            </p>

                        </div>

                    </section>


                    {/* ORDER ITEMS */}

                    <section className="confirmation-card">

                        <div className="confirmation-card-header">

                            <h2>
                                Ordered Items
                            </h2>

                            <span>
                                {orderedItems.length} item
                                {orderedItems.length !== 1 ? 's' : ''}
                            </span>

                        </div>


                        <div className="confirmed-items">

                            {orderedItems.map((item, index) => {

                                const itemName =
                                    item.productName ??
                                    item.name ??
                                    'Product'


                                const quantity =
                                    item.quantity ?? 0


                                /*
                                 * Backend OrderItemResponse uses
                                 * unitPrice.
                                 */

                                const price =
                                    item.unitPrice ??
                                    item.price ??
                                    0


                                const itemSubtotal =
                                    item.subtotal ??
                                    item.totalPrice ??
                                    Number(price) * Number(quantity)


                                return (

                                    <div
                                        className="confirmed-item"
                                        key={
                                            item.productId ??
                                            item.id ??
                                            index
                                        }
                                    >

                                        <div className="confirmed-item-image">

                                            <span>
                                                PRODUCT
                                            </span>

                                        </div>


                                        <div className="confirmed-item-info">

                                            <h3>
                                                {itemName}
                                            </h3>

                                            <p>
                                                ₹{Number(price).toLocaleString(
                                                'en-IN'
                                            )}
                                                {' × '}
                                                {quantity}
                                            </p>

                                        </div>


                                        <strong>

                                            ₹{Number(
                                            itemSubtotal
                                        ).toLocaleString(
                                            'en-IN'
                                        )}

                                        </strong>

                                    </div>
                                )
                            })}

                        </div>

                    </section>


                    {/* TOTAL */}

                    <section className="confirmation-card">

                        <div className="confirmation-total-row">

                            <span>
                                Total Paid
                            </span>

                            <strong>
                                ₹{totalAmount.toLocaleString('en-IN')}
                            </strong>

                        </div>


                        {isPaid ? (

                            <div className="payment-success-label">
                                ✓ Payment Successful
                            </div>

                        ) : (

                            <div className="payment-success-label">
                                Payment Status: {paymentStatus ?? 'UNKNOWN'}
                            </div>

                        )}


                        {paymentMethod && (

                            <div className="payment-method-label">
                                Payment Method: {paymentMethod}
                            </div>

                        )}

                    </section>

                </div>


                {/* ACTIONS */}

                <div className="confirmation-actions">

                    <Link
                        to="/orders"
                        className="confirmation-button"
                    >
                        View My Orders
                    </Link>


                    <Link
                        to="/products"
                        className="confirmation-secondary-button"
                    >
                        Continue Shopping
                    </Link>

                </div>

            </div>

        </main>
    )
}


export default OrderConfirmation