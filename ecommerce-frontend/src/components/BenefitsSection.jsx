function BenefitsSection() {
    const benefits = [
        {
            id: 1,
            icon: '🚚',
            title: 'Fast Delivery',
            description: 'Get your favorite products delivered quickly and safely.',
        },
        {
            id: 2,
            icon: '🔒',
            title: 'Secure Payments',
            description: 'Your payments and personal information are protected.',
        },
        {
            id: 3,
            icon: '↩️',
            title: 'Easy Returns',
            description: 'Simple and hassle-free returns when you need them.',
        },
        {
            id: 4,
            icon: '💬',
            title: 'Customer Support',
            description: 'We are here to help whenever you need us.',
        },
    ]

    return (
        <section className="benefits-section">

            <div className="benefits-grid">

                {benefits.map((benefit) => (
                    <div
                        className="benefit-card"
                        key={benefit.id}
                    >

                        <div className="benefit-icon">
                            {benefit.icon}
                        </div>

                        <h3>
                            {benefit.title}
                        </h3>

                        <p>
                            {benefit.description}
                        </p>

                    </div>
                ))}

            </div>

        </section>
    )
}

export default BenefitsSection