import { useState } from 'react'
import reactLogo from './assets/react.svg'
import appLogo from '/favicon.svg'
import PWABadge from './PWABadge.jsx'
import './App.css'
import HomePage from './Components/HomePage.jsx'
import CircuitBuilder from './Games/CircuitBuilder.jsx'
import LogicGatePuzzle from './Games/LogicGatePuzzle.jsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      {/* <PWABadge /> */}
      <HomePage />
      {/* <CircuitBuilder/> */}
      {/* <LogicGatePuzzle/> */}
    </>
  )
}

export default App
