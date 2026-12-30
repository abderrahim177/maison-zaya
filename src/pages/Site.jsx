import Header from '../components/site/Header.jsx'
import Hero from '../components/site/Hero.jsx'
import Editorial from '../components/site/Editorial.jsx'
import Details from '../components/site/Details.jsx'
import Parcel from '../components/site/Parcel.jsx'
import Steps from '../components/site/Steps.jsx'
import ArchBand from '../components/site/ArchBand.jsx'
import Testimonials from '../components/site/Testimonials.jsx'
import OrderForm from '../components/site/OrderForm.jsx'
import Faq from '../components/site/Faq.jsx'
import Footer from '../components/site/Footer.jsx'

export default function Site() {
  return (
    <div className="min-h-screen bg-ink">
      <Header />
      <main>
        <Hero />
        <Editorial />
        <Details />
        <Parcel />
        <Steps />
        <ArchBand />
        <Testimonials />
        <OrderForm />
        <Faq />
      </main>
      <Footer />
    </div>
  )
}
