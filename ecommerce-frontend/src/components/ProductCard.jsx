import {Link} from "react-router-dom";

function ProductCard({ product }) {
    // function handleAddToCartClick() {
    //     alert("Product added to cart!");
    // }
    return (
        <article className="product-card">

            <div className="product-image">
                <Link to={`/products/${product.id}` } className="product-image-link">
                    <span className="product-image-text">
                        {product.brand}
                    </span>
                </Link>
                <button className="wishlist-button">
                    ♡
                </button>
            </div>



            <div className="product-info">

                <p className="product-brand">
                    {product.brand}
                </p>

                <Link to={`/products/${product.id}`} className="product-name-link">
                    <h3 className="product-name">
                        {product.name}
                    </h3>
                </Link>

                <p className="product-description">
                    {product.description}
                </p>

                <div className="product-bottom">

                    <p className="product-price">
                        ₹{product.price.toLocaleString('en-IN')}
                    </p>

                    <button className="add-cart-button" onClick={()=>alert("Product was added to cart successfully!")}>
                        Add to Cart
                    </button>
                </div>

            </div>

        </article>
    )
}

export default ProductCard