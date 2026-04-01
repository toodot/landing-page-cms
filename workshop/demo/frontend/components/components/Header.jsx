import React from 'react';
import styles from './Header.module.css';

const Header = ({ logo, navigation }) => {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>{logo}</div>
      <nav className={styles.nav}>
        {navigation && navigation.map((item, index) => (
          <a key={index} href={item.href} className={styles.navItem}>{item.label}</a>
        ))}
      </nav>
    </header>
  );
};

export default Header;
