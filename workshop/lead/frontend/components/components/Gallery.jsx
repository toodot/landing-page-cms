import React from 'react';
import styles from './Gallery.module.css';

const Gallery = ({ images }) => {
  return (
    <section className={styles.gallery}>
      <h2 className={styles.heading}>Gallery</h2>
      <div className={styles.grid}>
        {images && images.map((img, index) => (
          <div key={index} className={styles.item}>
            <img src={img.src} alt={img.alt || ''} className={styles.image} />
            {img.caption && <div className={styles.caption}>{img.caption}</div>}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Gallery;
