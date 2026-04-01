import React from 'react';
import styles from './CTA.module.css';

const CTA = ({ title, subtitle, buttonText, buttonLink, backgroundColor = 'var(--primary-color)' }) => {
  return (
    <section className={styles.cta} style={{ backgroundColor }}>
      <div className={styles.content}>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.subtitle}>{subtitle}</p>
        {buttonText && buttonLink && (
          <a href={buttonLink} className={styles.button}>{buttonText}</a>
        )}
      </div>
    </section>
  );
};

export default CTA;
