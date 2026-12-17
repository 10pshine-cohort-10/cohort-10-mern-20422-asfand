import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = async () => {
    setLogoutError('');
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      setLogoutError(err.message || 'Could not log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          Notes App
        </NavLink>
        <nav className="nav-links" aria-label="Primary navigation">
          {user ? (
            <>
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Notes
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                {user.name}
              </NavLink>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? 'Logging out...' : 'Log Out'}
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Log In
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Sign Up
              </NavLink>
            </>
          )}
        </nav>
      </div>

      {logoutError && (
        <div className="navbar-error" role="alert">
          {logoutError}
        </div>
      )}
    </header>
  );
}

export default Navbar;
