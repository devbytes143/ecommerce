import Hero from '../../components/Hero'
import CategorySection from '../../components/CategorySection'
import FeaturedProducts from '../../components/FeaturedProducts'
import BenefitsSection from '../../components/BenefitsSection'

function Home() {
    return (
        <main>
            <Hero />
            <CategorySection />
            <FeaturedProducts />
            <BenefitsSection />
        </main>
    )
}

export default Home