import ContactForm from '../components/ContactForm/ContactForm.jsx'
import ContactHeader from '../components/ContactHeader/ContactHeader.jsx'
import ContactInfo from '../components/ContactInfo/ContactInfo.jsx'

export default function Contact() {
  return (
    <section className="page" id="page-contact" hidden>
      <div id="contact-fx" aria-hidden="true"></div>
      <div className="c3">
        <ContactHeader />
        <div className="shell c3-grid">
          <ContactForm />
          <ContactInfo />
        </div>
      </div>
    </section>
  )
}
