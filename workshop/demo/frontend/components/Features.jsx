import React from 'react';
import styles from './Features.module.css';

const Features = ({ features }) => {
  return (
    <section className={styles.features}>
      {features && features.map((feature, index) => (
        <div key={index} className={styles.feature}>
          <div className={styles.icon}>{feature.icon}</div>
          <h3 className={styles.title}>{feature.title}</h3>
          <p className={styles.description}>{feature.description}</p>
        </div>
      ))}
    </section>
  );
};

export default Features;
