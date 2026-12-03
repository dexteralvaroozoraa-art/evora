import { AnimatePresence, motion } from 'framer-motion'
import { Layout } from './components/layout/Layout'
import { useRoute, type Route } from './lib/router'
import Overview from './pages/Overview'
import SmartControl from './pages/SmartControl'
import Automation from './pages/Automation'
import Energy from './pages/Energy'
import Safety from './pages/Safety'
import Planner from './pages/Planner'
import Expand from './pages/Expand'
import Care from './pages/Care'
import Community from './pages/Community'
import Reuse from './pages/Reuse'
import MyHome from './pages/MyHome'
import Preferences from './pages/Preferences'

const PAGES: Record<Route, () => React.JSX.Element> = {
  overview: Overview,
  'smart-control': SmartControl,
  automation: Automation,
  energy: Energy,
  safety: Safety,
  planner: Planner,
  expand: Expand,
  care: Care,
  community: Community,
  reuse: Reuse,
  'my-home': MyHome,
  preferences: Preferences,
}

export default function App() {
  const route = useRoute()
  const Page = PAGES[route]
  return (
    <Layout>
      <AnimatePresence mode="wait">
        <motion.div key={route} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
          <Page />
        </motion.div>
      </AnimatePresence>
    </Layout>
  )
}
