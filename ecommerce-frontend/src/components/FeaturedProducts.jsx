import ProductCard from './ProductCard'

function FeaturedProducts() {
    const products = [
        {
            id: 1,
            name: 'iPhone 16',
            brand: 'Apple',
            description: 'Powerful performance designed for everyday life.',
            price: 89999,
        },
        {
            id: 2,
            name: 'Galaxy S25',
            brand: 'Samsung',
            description: 'Premium smartphone with intelligent features.',
            price: 74999,
        },
        {
            id: 3,
            name: 'Air Max',
            brand: 'Nike',
            description: 'Comfortable sneakers made for everyday movement.',
            price: 12999,
        },
        {
            id: 4,
            name: 'WH-1000XM5',
            brand: 'Sony',
            description: 'Immersive wireless headphones with premium sound.',
            price: 29990,
        },
    ]

    return (
        <section className="featured-products">

            <div className="section-heading">

                <p className="section-eyebrow">
                    TRENDING NOW
                </p>

                <h2>
                    Featured Products
                </h2>

                <p>
                    Discover some of our most popular products.
                </p>

            </div>

            <div className="product-grid">

                {products.map((product) => (
                    <ProductCard
                        key={product.id}
                        product={product}
                    />
                ))}

            </div>

        </section>
    )
}

export default FeaturedProducts