// src/App.tsx

import { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from 'react-router-dom';

import Homepage from './pages/Homepage';
import Mainlayout from './layouts/Mainlayout';
import Join from './pages/Join';
function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function App() {
  return (
   <div className="app">
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Mainlayout><Homepage /></Mainlayout>} />
        <Route path="/join" element={<Join />} />  
      </Routes>
    </Router>
   </div>
  );
}

export default App;