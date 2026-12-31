import { useState } from 'react'
import './App.css'
import { LandingPage } from './pages/LandingPage'
import {LoginSignUp} from './pages/LoginSignUp'
import {DashBoard} from './pages/DashBoard'
import AllQuestions from "./pages/AllQuestions";
import EditQuestion from "./pages/EditQuestion"; // adjust the path
import DetailNotes from './pages/DetailNotes'
import CreateContest from './pages/CreateContest'
import QuestionSelection from './pages/QuestionSelection'
import ContestStart from './pages/ContestStart'
import ContestStatus from './pages/ContestStatus'
import ContestHistory from './pages/ContestHistory'
import ProtectedRoute from './pages/ProtectedRoute'


import {BrowserRouter,Route,Routes} from 'react-router-dom';

function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
        <Routes>
          <Route path='/' element={<LandingPage/>}/>
          <Route path='/auth' element={<LoginSignUp/>}/>
          <Route element={<ProtectedRoute/>}>
             <Route path='/dashboard' element={<DashBoard/>}/>
             <Route path='/notes' element={<AllQuestions/>}/>
             <Route path="/notes/:id" element={<DetailNotes/>} />
              <Route path="/notes/:id/edit" element={<EditQuestion />} />
              <Route path="/contest" element={<CreateContest />} />
              <Route path="/contest/select" element={<QuestionSelection />} />
              <Route path="/contest/:id" element={<ContestStart />} />
              <Route path="/contest/:id/result" element={<ContestStatus />} />
              <Route path="/contesthistory" element={<ContestHistory />} />
          </Route>
        </Routes>
    </BrowserRouter>
  )
}

export default App
