        import { useState } from 'react'
        import { Link, useNavigate } from 'react-router-dom'
        import { useCart } from '../../context/CartContext'
        import {checkoutOrder, verifyPayment, getOrderById} from '../../services/orderService'
        import { loadRazorpay } from '../../utils/loadRazorpay'

        function Checkout() {
            const navigate = useNavigate()
            const {cartItems, loading: cartLoading, loadCart} = useCart()
            const [step, setStep] = useState(1)
            const [formData, setFormData] = useState({
                fullName: '',
                mobileNumber: '',
                address: '',
                city: '',
                state: '',
                pincode: ''
            })
            const [error, setError] = useState('')
            const [processingPayment, setProcessingPayment] = useState(false)
            const [paymentMethod, setPaymentMethod] = useState('ONLINE')

            const subtotal = cartItems.reduce((total, item) =>
                    total + item.price * item.quantity, 0
            )

            const totalItems = cartItems.reduce((total, item) =>
                    total + item.quantity, 0
            )

            const handleChange = (event) => {
                const { name, value } = event.target
                setFormData((currentData) => ({
                    ...currentData, [name]: value
                }))
            }


            /*
             * STEP 1
             *
             * Save shipping information locally.
             *
             * No backend order is created yet.
             */

            const handleAddressSubmit = (event) => {
                event.preventDefault()
                setError('')
                setStep(2)
            }

            /*
             * STEP 2
             *
             * Move from confirmation to payment.
             */

            const handleContinueToPayment = () => {
                setError('')
                setStep(3)
            }

            /*
             * STEP 3
             *
             * Start the real Razorpay payment flow.
             */

            const handlePayment = async () => {
                setError('')
                setProcessingPayment(true)
                try {
                    // COD: create the order without opening Razorpay.
                    if (paymentMethod === 'COD') {
                        const order = await checkoutOrder({shippingAddress: formData, paymentMethod: 'COD'})

                        await loadCart()

                        const confirmedOrder = await getOrderById(order.orderId)

                        navigate('/order-confirmation', {state: {order: confirmedOrder}})

                        return
                    }
                    //ONLINE: continue with your existing Razorpay flow.
                    /*
                     * 1. Load Razorpay Checkout.
                     */
                    const razorpayLoaded = await loadRazorpay()
                    if (!razorpayLoaded) {
                        throw new Error('Unable to load payment gateway. Please try again.')
                    }

                    /*
                     * 2. Ask our backend to create:
                     *
                     *    ShopX Order
                     *    Payment
                     *    Razorpay Order
                     */

                    const checkoutData = {shippingAddress: formData, paymentMethod: 'ONLINE'}

                    const order = await checkoutOrder(checkoutData)

                    /*
                     * Payment information comes
                     * from the backend response.
                     */

                    const payment = order.payment
                    if (!payment) {
                        throw new Error('Payment information was not returned by the server.')
                    }

                    if (!payment.gatewayOrderId) {
                        throw new Error('Razorpay order ID was not returned by the server.')
                    }

                    /*
                     * 3. Configure Razorpay Checkout.
                     */

                    const options = {
                        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                        amount: Math.round(Number(payment.amount) * 100),
                        currency: payment.currency,
                        name: 'ShopX',
                        description: `Order #${order.orderId}`,
                        order_id: payment.gatewayOrderId,
                        prefill: {
                            name: formData.fullName,
                            contact: formData.mobileNumber
                        },
                        notes: {
                            shopx_order_id: String(order.orderId)
                        },

                        theme: {
                            color: '#111827'
                        },

                        /*
                         * Razorpay Checkout success.
                         */

                        handler: async function (response) {
                            try {
                                /*
                                 * IMPORTANT:
                                 *
                                 * Do not trust the frontend response
                                 * as proof of payment.
                                 *
                                 * Send it to our backend.
                                 */
                                const verificationData = {
                                    razorpayOrderId: response.razorpay_order_id,
                                    razorpayPaymentId: response.razorpay_payment_id,
                                    razorpaySignature: response.razorpay_signature
                                }

                                /*
                                 * Backend verifies Razorpay
                                 * signature.
                                 */

                                await verifyPayment(verificationData)

                                /*
                                 * Fetch the updated order.
                                 */

                                const confirmedOrder = await getOrderById(order.orderId)

                                /*
                                 * Refresh cart state.
                                 */

                                await loadCart()

                                /*
                                 * Only navigate after
                                 * backend verification.
                                 */

                                navigate('/order-confirmation', {
                                    state: {
                                        order: confirmedOrder
                                    }
                                })
                            } catch (error) {
                                console.error('Payment verification failed:', error)
                                setError(error.response?.data?.message || 'Payment verification failed. Please check your order status.')
                            } finally {
                                setProcessingPayment(false)
                            }
                        },

                        /*
                         * Customer closes Razorpay.
                         */

                        modal: {
                            ondismiss: function () {
                                setProcessingPayment(false)
                                setError('Payment was cancelled. Your order is still pending payment.')
                            }
                        }
                    }


                    /*
                     * Create Razorpay Checkout.
                     */

                    const razorpay = new window.Razorpay(options)


                    /*
                     * Payment failure.
                     */

                    razorpay.on(
                        'payment.failed',
                        function (response) {

                            console.error(
                                'Razorpay payment failed:',
                                response.error
                            )

                            setProcessingPayment(false)

                            setError(
                                response.error?.description ||
                                'Payment failed. Please try again.'
                            )
                        }
                    )


                    /*
                     * Open Razorpay Checkout.
                     */

                    razorpay.open()

                } catch (error) {

                    console.error(
                        'Checkout/payment error:',
                        error
                    )

                    setProcessingPayment(false)

                    setError(
                        error.response?.data?.message ||
                        error.message ||
                        'Unable to start payment. Please try again.'
                    )
                }
            }


            /*
             * CART LOADING
             */

            if (cartLoading) {

                return (
                    <main className="checkout-page">

                        <div className="checkout-container">

                            <p className="checkout-loading">
                                Loading your cart...
                            </p>

                        </div>

                    </main>
                )
            }


            /*
             * EMPTY CART
             */

            if (cartItems.length === 0) {

                return (
                    <main className="checkout-page">

                        <div className="checkout-container checkout-empty">

                            <p className="section-eyebrow">
                                CHECKOUT
                            </p>

                            <h1>
                                Your cart is empty
                            </h1>

                            <p>
                                Add some products before proceeding to checkout.
                            </p>

                            <Link
                                to="/products"
                                className="checkout-back-button"
                            >
                                Continue Shopping
                            </Link>

                        </div>

                    </main>
                )
            }


            return (

                <main className="checkout-page">

                    <div className="checkout-container">


                        {/* HEADER */}

                        <div className="checkout-header">

                            <p className="section-eyebrow">
                                CHECKOUT
                            </p>

                            <h1>
                                Complete Your Order
                            </h1>

                            <p>
                                Review your details and complete your purchase.
                            </p>

                        </div>


                        {/* PROGRESS */}

                        <div className="checkout-progress">

                            <div
                                className={`checkout-step ${
                                    step >= 1 ? 'active' : ''
                                }`}
                            >
                                <span>1</span>
                                <p>Address</p>
                            </div>

                            <div
                                className={`checkout-progress-line ${
                                    step >= 2 ? 'active' : ''
                                }`}
                            />

                            <div
                                className={`checkout-step ${
                                    step >= 2 ? 'active' : ''
                                }`}
                            >
                                <span>2</span>
                                <p>Confirm</p>
                            </div>

                            <div
                                className={`checkout-progress-line ${
                                    step >= 3 ? 'active' : ''
                                }`}
                            />

                            <div
                                className={`checkout-step ${
                                    step >= 3 ? 'active' : ''
                                }`}
                            >
                                <span>3</span>
                                <p>Payment</p>
                            </div>

                        </div>


                        {/* ERROR */}

                        {error && (

                            <div className="checkout-error">
                                {error}
                            </div>

                        )}


                        {/* =====================================
                            STEP 1 — ADDRESS
                        ===================================== */}

                        {step === 1 && (

                            <form
                                className="checkout-layout"
                                onSubmit={handleAddressSubmit}
                            >

                                <section className="checkout-card">

                                    <div className="checkout-card-header">

                                        <h2>
                                            Shipping Address
                                        </h2>

                                        <p>
                                            Where should we deliver your order?
                                        </p>

                                    </div>


                                    <div className="checkout-form">

                                        <div className="checkout-form-group">

                                            <label htmlFor="fullName">
                                                Full Name
                                            </label>

                                            <input
                                                id="fullName"
                                                name="fullName"
                                                type="text"
                                                value={formData.fullName}
                                                onChange={handleChange}
                                                maxLength="100"
                                                required
                                            />

                                        </div>


                                        <div className="checkout-form-group">

                                            <label htmlFor="mobileNumber">
                                                Mobile Number
                                            </label>

                                            <small>
                                                Enter a valid 10-digit Indian mobile number.
                                            </small>

                                            <input
                                                id="mobileNumber"
                                                name="mobileNumber"
                                                type="tel"
                                                value={formData.mobileNumber}
                                                onChange={handleChange}
                                                pattern="[6-9][0-9]{9}"
                                                maxLength="10"
                                                placeholder="10-digit mobile number"
                                                required
                                            />

                                        </div>


                                        <div className="checkout-form-group">

                                            <label htmlFor="address">
                                                Address
                                            </label>

                                            <textarea
                                                id="address"
                                                name="address"
                                                value={formData.address}
                                                onChange={handleChange}
                                                maxLength="200"
                                                rows="4"
                                                placeholder="House number, street, area"
                                                required
                                            />

                                        </div>


                                        <div className="checkout-form-row">

                                            <div className="checkout-form-group">

                                                <label htmlFor="city">
                                                    City
                                                </label>

                                                <input
                                                    id="city"
                                                    name="city"
                                                    type="text"
                                                    value={formData.city}
                                                    onChange={handleChange}
                                                    maxLength="100"
                                                    required
                                                />

                                            </div>


                                            <div className="checkout-form-group">

                                                <label htmlFor="state">
                                                    State
                                                </label>

                                                <input
                                                    id="state"
                                                    name="state"
                                                    type="text"
                                                    value={formData.state}
                                                    onChange={handleChange}
                                                    maxLength="100"
                                                    required
                                                />

                                            </div>

                                        </div>


                                        <div className="checkout-form-group">

                                            <label htmlFor="pincode">
                                                Pincode
                                            </label>

                                            <input
                                                id="pincode"
                                                name="pincode"
                                                type="text"
                                                value={formData.pincode}
                                                onChange={handleChange}
                                                pattern="[1-9][0-9]{5}"
                                                maxLength="6"
                                                placeholder="6-digit pincode"
                                                required
                                            />

                                        </div>

                                    </div>

                                </section>


                                <aside className="checkout-summary">

                                    <h2>
                                        Order Summary
                                    </h2>

                                    <div className="checkout-summary-items">

                                        {cartItems.map((item) => (

                                            <div
                                                className="checkout-summary-item"
                                                key={item.id}
                                            >

                                                <div>

                                                    <p className="checkout-item-name">
                                                        {item.name}
                                                    </p>

                                                    <p className="checkout-item-quantity">
                                                        Qty: {item.quantity}
                                                    </p>

                                                </div>

                                                <span>
                                                    ₹{(
                                                    item.price *
                                                    item.quantity
                                                ).toLocaleString('en-IN')}
                                                </span>

                                            </div>

                                        ))}

                                    </div>


                                    <div className="checkout-summary-divider" />


                                    <div className="checkout-summary-total">

                                        <span>
                                            Total
                                        </span>

                                        <strong>
                                            ₹{subtotal.toLocaleString('en-IN')}
                                        </strong>

                                    </div>


                                    <button
                                        type="submit"
                                        className="place-order-button"
                                    >
                                        Continue to Review
                                    </button>

                                </aside>

                            </form>

                        )}


                        {/* =====================================
                            STEP 2 — CONFIRM
                        ===================================== */}

                        {step === 2 && (

                            <div className="checkout-layout">

                                <section className="checkout-card">

                                    <div className="checkout-card-header">

                                        <h2>
                                            Confirm Your Order
                                        </h2>

                                        <p>
                                            Review your shipping and ordering details.
                                        </p>

                                    </div>


                                    <div className="confirmation-section">

                                        <div className="confirmation-header">

                                            <h3>
                                                Shipping Information
                                            </h3>

                                            <button
                                                type="button"
                                                className="edit-checkout-button"
                                                onClick={() => setStep(1)}
                                            >
                                                Edit
                                            </button>

                                        </div>


                                        <div className="shipping-details">

                                            <p>
                                                <strong>
                                                    {formData.fullName}
                                                </strong>
                                            </p>

                                            <p>
                                                {formData.mobileNumber}
                                            </p>

                                            <p>
                                                {formData.address}
                                            </p>

                                            <p>
                                                {formData.city}, {formData.state}
                                            </p>

                                            <p>
                                                {formData.pincode}
                                            </p>

                                        </div>

                                    </div>


                                    <div className="confirmation-divider" />


                                    <div className="confirmation-section">

                                        <h3>
                                            Order Details
                                        </h3>

                                        <div className="confirmation-items">

                                            {cartItems.map((item) => (

                                                <div
                                                    className="confirmation-item"
                                                    key={item.id}
                                                >

                                                    <div>

                                                        <p>
                                                            {item.name}
                                                        </p>

                                                        <span>
                                                            ₹{item.price.toLocaleString('en-IN')}
                                                            {' × '}
                                                            {item.quantity}
                                                        </span>

                                                    </div>

                                                    <strong>
                                                        ₹{(
                                                        item.price *
                                                        item.quantity
                                                    ).toLocaleString('en-IN')}
                                                    </strong>

                                                </div>

                                            ))}

                                        </div>

                                    </div>

                                </section>


                                <aside className="checkout-summary">

                                    <h2>
                                        Order Total
                                    </h2>

                                    <div className="checkout-summary-row">

                                        <span>
                                            Items
                                        </span>

                                        <span>
                                            {totalItems}
                                        </span>

                                    </div>

                                    <div className="checkout-summary-row">

                                        <span>
                                            Shipping
                                        </span>

                                        <span>
                                            Free
                                        </span>

                                    </div>


                                    <div className="checkout-summary-divider" />


                                    <div className="checkout-summary-total">

                                        <span>
                                            Total
                                        </span>

                                        <strong>
                                            ₹{subtotal.toLocaleString('en-IN')}
                                        </strong>

                                    </div>


                                    <button
                                        type="button"
                                        className="place-order-button"
                                        onClick={handleContinueToPayment}
                                    >
                                        Continue to Payment
                                    </button>


                                    <button
                                        type="button"
                                        className="back-checkout-button"
                                        onClick={() => setStep(1)}
                                    >
                                        Back to Address
                                    </button>

                                </aside>

                            </div>

                        )}


                        {/* =====================================
                            STEP 3 — PAYMENT
                        ===================================== */}

                        {step === 3 && (

                            <div className="payment-layout">

                                <section className="payment-card">

                                    <div className="payment-card-header">

                                        <p className="section-eyebrow">
                                            SECURE PAYMENT
                                        </p>

                                        <h2>
                                            Complete Your Payment
                                        </h2>

                                        <p>
                                            You will be securely redirected to Razorpay Checkout.
                                        </p>

                                    </div>


                                    {/*<div className="payment-method">*/}

                                    {/*    <div className="payment-method-icon">*/}
                                    {/*        ₹*/}
                                    {/*    </div>*/}

                                    {/*    <div>*/}

                                    {/*        <h3>*/}
                                    {/*            Online Payment*/}
                                    {/*        </h3>*/}

                                    {/*        <p>*/}
                                    {/*            Secure payment powered by Razorpay.*/}
                                    {/*        </p>*/}

                                    {/*    </div>*/}

                                    {/*</div>*/}
                                    {/*<div className="payment-notice">*/}

                                    {/*    <strong>*/}
                                    {/*        Secure Payment*/}
                                    {/*    </strong>*/}

                                    {/*    <p>*/}
                                    {/*        Your payment details are handled securely by Razorpay.*/}
                                    {/*    </p>*/}

                                    {/*</div>*/}


                                    <div className="payment-options">

                                        <label
                                            className={`payment-option ${
                                                paymentMethod === 'ONLINE' ? 'selected' : ''
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="ONLINE"
                                                checked={paymentMethod === 'ONLINE'}
                                                onChange={() => setPaymentMethod('ONLINE')}
                                                disabled={processingPayment}
                                            />

                                            <div className="payment-method-icon">
                                                💳
                                            </div>

                                            <div className="payment-option-details">
                                                <h3>Online Payment</h3>
                                                <p>Pay securely using Razorpay.</p>
                                                <span>UPI, cards and other supported methods</span>
                                            </div>
                                        </label>

                                        <label
                                            className={`payment-option ${
                                                paymentMethod === 'COD' ? 'selected' : ''
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="paymentMethod"
                                                value="COD"
                                                checked={paymentMethod === 'COD'}
                                                onChange={() => setPaymentMethod('COD')}
                                                disabled={processingPayment}
                                            />

                                            <div className="payment-method-icon">
                                                🪙
                                            </div>

                                            <div className="payment-option-details">
                                                <h3>Cash on Delivery</h3>
                                                <p>Pay when your order arrives.</p>
                                                <span>No online payment required now</span>
                                            </div>
                                        </label>

                                    </div>

                                    <div className="payment-notice">
                                        <strong>
                                            {paymentMethod === 'ONLINE'
                                                ? 'Secure Online Payment'
                                                : 'Cash on Delivery'}
                                        </strong>

                                        <p>
                                            {paymentMethod === 'ONLINE'
                                                ? 'You will continue to Razorpay to complete your payment securely.'
                                                : 'Your order will be placed now. Please pay the delivery agent when your order arrives.'}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="place-order-button payment-button"
                                        onClick={handlePayment}
                                        disabled={processingPayment}
                                    >
                                        {processingPayment ? 'Processing Order...'
                                            : paymentMethod === 'ONLINE' ? `Pay ₹${subtotal.toLocaleString('en-IN')}`
                                                : `Place Order · ₹${subtotal.toLocaleString('en-IN')}`
                                        }
                                    </button>


                                    <button
                                        type="button"
                                        className="back-checkout-button"
                                        onClick={() => setStep(2)}
                                        disabled={processingPayment}
                                    >
                                        Back to Review
                                    </button>

                                </section>


                                <aside className="checkout-summary">

                                    <h2>
                                        Payment Summary
                                    </h2>

                                    <div className="checkout-summary-row">

                                        <span>
                                            Items
                                        </span>

                                        <span>
                                            {totalItems}
                                        </span>

                                    </div>

                                    <div className="checkout-summary-row">

                                        <span>
                                            Shipping
                                        </span>

                                        <span>
                                            Free
                                        </span>

                                    </div>


                                    <div className="checkout-summary-divider" />


                                    <div className="checkout-summary-total">

                                        <span>
                                            Amount to Pay
                                        </span>

                                        <strong>
                                            ₹{subtotal.toLocaleString('en-IN')}
                                        </strong>

                                    </div>

                                </aside>

                            </div>

                        )}

                    </div>

                </main>
            )
        }


        export default Checkout