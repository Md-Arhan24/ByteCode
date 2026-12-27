import { useState } from 'react'
import './App.css'
import { LandingPage } from './pages/LandingPage'
import {LoginSignUp} from './pages/LoginSignUp'
import {DashBoard} from './pages/DashBoard'
import AllQuestions from "./pages/AllQuestions";
import EditQuestion from "./pages/EditQuestion"; // adjust the path
import DetailNotes from './pages/DetailNotes'



import {BrowserRouter,Route,Routes} from 'react-router-dom';

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
        <Routes>
          <Route path='/' element={<LandingPage/>}/>
          <Route path='/auth' element={<LoginSignUp/>}/>
          <Route path='/dashboard' element={<DashBoard/>}/>
          <Route path='/notes' element={<AllQuestions/>}/>
          <Route path="/notes/:id" element={<DetailNotes/>} />
          <Route path="/notes/:id/edit" element={<EditQuestion />} />
        </Routes>
    </BrowserRouter>
  )
}

export default App
