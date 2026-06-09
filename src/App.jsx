import { HashRouter as BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import Board from './pages/Board';
import Admin from './pages/Admin';
import { useVisitorLog } from './hooks/useVisitorLog';
import './App.css';

function Nav() {
  const { pathname } = useLocation();
  return (
    <nav className="nav">
      <Link to="/" className={pathname === '/' ? 'nav-link active' : 'nav-link'}>🗒️ 게시판</Link>
      <Link to="/admin" className={pathname === '/admin' ? 'nav-link active' : 'nav-link'}>📊 방문자 로그</Link>
    </nav>
  );
}

function AppInner() {
  useVisitorLog();
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<Board />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  );
}
