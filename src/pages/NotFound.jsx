import { Page, Words } from '../components/motion.jsx'
import { Btn } from '../components/Buttons.jsx'
export default function NotFound() {
  return (
    <Page>
      <section className="phero" style={{ minHeight: '80vh' }}>
        <div className="container">
          <Words text="Off course." className="phero-title" accentLast />
          <p className="phero-text">This page has flown off the map.</p>
          <div style={{ marginTop: 28 }}><Btn to="/" icon="PlaneLanding">Back home</Btn></div>
        </div>
      </section>
    </Page>
  )
}
