import './App.css'
import HomePage from './Pages/HomePage/HomePage';
import AuthPage from './Pages/AuthPage/AuthPage';
import DataSearchPage from './Pages/DataSearchPage/DataSearchPage';
import SearchResultsPage from './Pages/SearchResultsPage/SearchResultsPage';
import ProtectedRoute from './Components/ProtectedRoute/ProtectedRoute';

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {

  return (
    <Router>
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path='/login' element={<AuthPage />} />  
        <Route path='/search' element={
          <ProtectedRoute>
            <DataSearchPage />
          </ProtectedRoute>
        } />  
        <Route path='/results' element={
          <ProtectedRoute>
            <SearchResultsPage />
          </ProtectedRoute>
        } />  
      </Routes>
    </Router>
  )
}

export default App
