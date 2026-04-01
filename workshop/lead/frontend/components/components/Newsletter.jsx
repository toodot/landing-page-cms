import React, { useState } from 'react';
import styles from './Newsletter.module.css';

const Newsletter = ({ onSubscribe }) => {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubscribe) onSubscribe(email);
    setEmail('');
  };

  return (
    <section className={styles.newsletter}>
      <div className={styles.content}>
        <h2 className={styles.title}>Subscribe to Our Newsletter</h2>
        <p className={styles.description}>Stay updated with our latest news and offers.</p>
        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className={styles.input}
            required
          />
          <button type="submit" className={styles.button}>Subscribe</button>
        </form>
      </div>
    </section>
  );
};

export default Newsletter;
