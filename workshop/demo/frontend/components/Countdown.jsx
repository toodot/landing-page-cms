import React, { useState, useEffect } from 'react';
import styles from './Countdown.module.css';

const Countdown = ({ targetDate, onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = new Date(targetDate) - new Date();
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60)
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
      if (newTimeLeft.days === 0 && newTimeLeft.hours === 0 && newTimeLeft.minutes === 0 && newTimeLeft.seconds === 0) {
        clearInterval(timer);
        if (onComplete) onComplete();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const pad = (num) => num.toString().padStart(2, '0');

  return (
    <section className={styles.countdown}>
      <h2 className={styles.heading}>Countdown</h2>
      <div className={styles.timer}>
        <div className={styles.unit}>
          <span className={styles.value}>{pad(timeLeft.days)}</span>
          <span className={styles.label}>Days</span>
        </div>
        <div className={styles.unit}>
          <span className={styles.value}>{pad(timeLeft.hours)}</span>
          <span className={styles.label}>Hours</span>
        </div>
        <div className={styles.unit}>
          <span className={styles.value}>{pad(timeLeft.minutes)}</span>
          <span className={styles.label}>Minutes</span>
        </div>
        <div className={styles.unit}>
          <span className={styles.value}>{pad(timeLeft.seconds)}</span>
          <span className={styles.label}>Seconds</span>
        </div>
      </div>
    </section>
  );
};

export default Countdown;
