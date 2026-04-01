import React from 'react';
import styles from './Testimonials.module.css';

const Testimonials = ({ testimonials }) => {
  return (
    <section className={styles.testimonials}>
      <h2 className={styles.heading}>What Our Customers Say</h2>
      <div className={styles.list}>
        {testimonials && testimonials.map((testimonial, index) => (
          <div key={index} className={styles.card}>
            <p className={styles.quote}>"{testimonial.quote}"</p>
            <div className={styles.author}>
              <div className={styles.avatar}>{testimonial.name.charAt(0)}</div>
              <div>
                <div className={styles.name}>{testimonial.name}</div>
                <div className={styles.role}>{testimonial.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
