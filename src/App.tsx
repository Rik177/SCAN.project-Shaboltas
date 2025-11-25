import './App.css'
import HomePage from './Pages/HomePage/HomePage';
import AuthPage from './Pages/AuthPage/AuthPage';
import DataSearchPage from './Pages/DataSearchPage/DataSearchPage';

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {

  return (
    <Router>
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path='/login' element={<AuthPage />} />  
        <Route path='/search' element={<DataSearchPage />} />  
      </Routes>
    </Router>
  )
}

export default App
