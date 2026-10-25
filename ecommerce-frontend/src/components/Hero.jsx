import { Link } from "react-router-dom";

function Hero() {
    return (
        <section className="hero">
            <div className="hero-content">
                <p className="hero-eyebrow">
                    DISCOVER SOMETHING NEW
                </p>

                <h1>
                    Find products
                    <br />
                    you'll love.
                </h1>

                <p className="hero-description">
                    Discover carefully selected products designed
                    to <br/>make your everyday life better.
                </p>

                <div className="hero-actions">
                    <Link to="/products" className="primary-button">
                        Shop Products
                    </Link>

                    <Link to="/categories" className="secondary-button">
                        Explore Categories
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default Hero;