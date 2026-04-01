import React from 'react';
import styles from './Hero.module.css';

const Hero = ({ title, subtitle, ctaText, ctaLink, backgroundImage }) => {
  return (
    <section className={styles.hero} style={backgroundImage ? { backgroundImage: `url(${backgroundImage})` } : {}}>
      <div className={styles.overlay}></div>
      <div className={styles.content}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.subtitle}>{subtitle}</p>
        {ctaText && ctaLink && (
          <a href={ctaLink} className={styles.ctaButton}>{ctaText}</a>
        )}
      </div>
    </section>
  );
};

export default Hero;
