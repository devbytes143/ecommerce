function Footer() {
    return (
        <footer className="footer">

            <div className="footer-container">

                <div className="footer-brand">
                    <div className="footer-logo">
                        SHOPX
                    </div>

                    <p>
                        Discover products you'll love,
                        <br />
                        all in one place.
                    </p>
                </div>

                <div className="footer-column">
                    <h3>Shop</h3>

                    <a href="/products">All Products</a>
                    <a href="/categories">Categories</a>
                    <a href="/collections">Collections</a>
                </div>

                <div className="footer-column">
                    <h3>Account</h3>

                    <a href="/login">Login</a>
                    <a href="/register">Create Account</a>
                    <a href="/orders">My Orders</a>
                </div>

                <div className="footer-column">
                    <h3>Support</h3>

                    <a href="/contact">Contact Us</a>
                    <a href="/shipping">Shipping</a>
                    <a href="/returns">Returns</a>
                </div>

            </div>

            <div className="footer-bottom">

                <p>
                    © 2026 ShopX. All rights reserved.
                </p>

                <div className="footer-socials">
                    <a href="/">Instagram</a>
                    <a href="/">Facebook</a>
                    <a href="/">Twitter</a>
                </div>

            </div>

        </footer>
    )
}

export default Footer