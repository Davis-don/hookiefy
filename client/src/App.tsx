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
import Signin from './pages/Signin';
import Join from './pages/Join';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Cookies from './pages/Cookies';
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
        <Route path="/signin" element={<Signin />} /> 
        <Route path="/join" element={<Join />} /> 
        <Route path="/terms" element={<Terms />} /> 
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/cookies" element={<Cookies />} />
      </Routes>
    </Router>
   </div>
  );
}

export default App;