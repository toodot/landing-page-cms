import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './Header.module.css';

const Header = ({ logo }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const isLoggedIn = !!token;
  const isAdmin = userRole === 'admin';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  return (
    <header className={styles.header}>
      <div className={styles.logo}>{logo}</div>
      <nav className={styles.nav}>
        <Link to="/" className={styles.navItem}>Home</Link>
        <Link to="/features" className={styles.navItem}>Features</Link>
        {isLoggedIn ? (
          <>
            <Link to="/builder" className={styles.navItem}>Builder</Link>
            <Link to="/templates" className={styles.navItem}>Templates</Link>
            {isAdmin && <Link to="/admin" className={styles.navItem}>Admin</Link>}
            <button onClick={handleLogout} className={styles.navButton}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className={styles.navItem}>Log In</Link>
            <Link to="/signup" className={styles.navButton}>Sign Up</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Header;
