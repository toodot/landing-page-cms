import React from 'react';
import styles from './Pricing.module.css';

const Pricing = ({ plans }) => {
  return (
    <section className={styles.pricing}>
      <h2 className={styles.heading}>Pricing Plans</h2>
      <div className={styles.plans}>
        {plans && plans.map((plan, index) => (
          <div key={index} className={`${styles.plan} ${plan.popular ? styles.popular : ''}`}>
            {plan.popular && <div className={styles.popularBadge}>Most Popular</div>}
            <h3 className={styles.planName}>{plan.name}</h3>
            <div className={styles.price}>
              <span className={styles.currency}>$</span>
              <span className={styles.amount}>{plan.price}</span>
              <span className={styles.period}>/month</span>
            </div>
            <p className={styles.description}>{plan.description}</p>
            <ul className={styles.features}>
              {plan.features && plan.features.map((feature, i) => (
                <li key={i} className={styles.featureItem}>{feature}</li>
              ))}
            </ul>
            <button className={styles.ctaButton}>Get Started</button>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Pricing;
