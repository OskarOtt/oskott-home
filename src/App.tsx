import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Portfolio from './Portfolio'
import PushupsApp from './pushups/PushupsApp'
import FlinkPrivacyPolicy from './pages/FlinkPrivacyPolicy'
import Scoreboard from './pages/Scoreboard'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Portfolio />} />
        <Route path="/pushups/*" element={<PushupsApp />} />
        <Route path="/flink/privacypolicy" element={<FlinkPrivacyPolicy />} />
        <Route path="/scoreboard-x7k2" element={<Scoreboard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
