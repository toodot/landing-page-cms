import React from 'react';
import styles from './Footer.module.css';

const Footer = ({ company, links, social }) => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <h3 className={styles.company}>{company}</h3>
          <p className={styles.copyright}>© {new Date().getFullYear()} {company}. All rights reserved.</p>
        </div>
        {links && links.length > 0 && (
          <ul className={styles.links}>
            {links.map((link, index) => (
              <li key={index}><a href={link.href} className={styles.link}>{link.label}</a></li>
            ))}
          </ul>
        )}
        {social && social.length > 0 && (
          <div className={styles.social}>
            {social.map((platform, index) => (
              <a key={index} href={platform.href} className={styles.socialIcon} aria-label={platform.name}>
                {platform.icon || platform.name}
              </a>
            ))}
          </div>
        )}
      </div>
    </footer>
  );
};

export default Footer;
