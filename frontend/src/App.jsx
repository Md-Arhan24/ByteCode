import { useState } from 'react'
import './App.css'
import { LandingPage } from './pages/LandingPage'
import {LoginSignUp} from './pages/LoginSignUp'
import {DashBoard} from './pages/DashBoard'

import {BrowserRouter,Route,Routes} from 'react-router-dom';

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
        <Routes>
          <Route path='/' element={<LandingPage/>}/>
          <Route path='/auth' element={<LoginSignUp/>}/>
          <Route path='/dashboard' element={<DashBoard/>}/>

        </Routes>
    </BrowserRouter>
  )
}

export default App
