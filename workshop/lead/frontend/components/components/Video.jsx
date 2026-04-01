import React from 'react';
import styles from './Video.module.css';

const Video = ({ src, poster, title, width = '100%', height = 'auto' }) => {
  return (
    <section className={styles.video}>
      <div className={styles.container}>
        <video
          className={styles.videoElement}
          src={src}
          poster={poster}
          title={title}
          controls
          style={{ width, height }}
        />
      </div>
    </section>
  );
};

export default Video;
