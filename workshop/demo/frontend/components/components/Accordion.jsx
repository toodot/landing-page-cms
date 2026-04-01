import React, { useState } from 'react';
import styles from './Accordion.module.css';

const Accordion = ({ items }) => {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className={styles.accordion}>
      {items && items.map((item, index) => (
        <div key={index} className={styles.item}>
          <button
            className={styles.header}
            onClick={() => toggle(index)}
            aria-expanded={openIndex === index}
          >
            <span className={styles.title}>{item.title}</span>
            <span className={`${styles.icon} ${openIndex === index ? styles.open : ''}`}>▾</span>
          </button>
          {openIndex === index && (
            <div className={styles.content}>
              {item.content}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default Accordion;
