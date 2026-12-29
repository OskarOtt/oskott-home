import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Portfolio from './Portfolio'
import PushupsApp from './pushups/PushupsApp'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Portfolio />} />
        <Route path="/pushups/*" element={<PushupsApp />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
