import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../app/features/authSlice';
import { LayoutDashboard, LogOut, ScanSearch, WandSparkles } from 'lucide-react';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const logoutUser = () => { navigate('/'); dispatch(logout()); };

  return <header className="app-nav">
    <nav className="flex items-center justify-between max-w-7xl mx-auto px-4 py-3.5">
      <Link to="/" aria-label="Go to landing page" className="flex items-center gap-3"><img src="/logo.svg" alt="Resume Builder" className="h-10 w-auto" /></Link>
      <div className="nav-links">
        <NavLink to="/app" end className={({ isActive }) => isActive ? 'active' : ''}><span className="inline-flex items-center gap-2"><LayoutDashboard size={15}/> Dashboard</span></NavLink>
        <NavLink to="/app/ats" className={({ isActive }) => isActive ? 'active' : ''}><span className="inline-flex items-center gap-2"><ScanSearch size={15}/> ATS Checker</span></NavLink>
        <NavLink to="/app/tailor" className={({ isActive }) => isActive ? 'active' : ''}><span className="inline-flex items-center gap-2"><WandSparkles size={15}/> Tailor</span></NavLink>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center justify-center size-9 rounded-full bg-violet-500/20 text-violet-200 text-xs font-bold">{user?.name?.slice(0,1)?.toUpperCase() || 'U'}</div>
        <span className="hidden md:block text-xs text-slate-300">{user?.name || 'Your workspace'}</span>
        <button onClick={logoutUser} className="logout-button inline-flex items-center gap-2"><LogOut size={14}/><span className="hidden sm:inline">Logout</span></button>
      </div>
    </nav>
  </header>;
};

export default Navbar;
