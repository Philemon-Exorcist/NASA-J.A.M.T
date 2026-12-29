import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <header className={styles.topbar}>
        <Link className={styles.wordmark} href="/" aria-label="JAMT home">
          <span className={styles.mark} aria-hidden="true">
            J
          </span>
          <span>JAMT</span>
        </Link>
        <span className={styles.topbarLabel}>MISSION CONTROL</span>
        <span className={styles.liveStatus}>
          <span aria-hidden="true" />
          SIMULATION READY
        </span>
      </header>

      <section className={styles.hero} aria-labelledby="mission-title">
        <div className={styles.copy}>
          <p className={styles.eyebrow}>JUNIOR ASTRONAUT MISSION TRAINER</p>
          <h1 id="mission-title">
            Your next
            <br />
            frontier is <em>Mars.</em>
          </h1>
          <p className={styles.description}>
            Step into the outpost, take on the mission, and see what it takes
            to explore another world.
          </p>
          <Link className={styles.launchButton} href="/play" prefetch={false}>
            <span>Launch mission</span>
            <span aria-hidden="true">-&gt;</span>
          </Link>
          <p className={styles.launchNote}>
            The simulation loads when you launch.
          </p>
        </div>

        <div className={styles.planetScene} aria-hidden="true">
          <div className={styles.orbit} />
          <div className={`${styles.orbit} ${styles.orbitTwo}`} />
          <div className={styles.planet}>
            <div className={styles.planetShade} />
            <div className={styles.planetRidge} />
          </div>
          <span className={styles.sceneLabel}>MARS / SOL 001</span>
        </div>
      </section>

      <footer className={styles.footer}>
        <span>FIELD SIMULATION <b>01</b></span>
        <span className={styles.footerRule} />
        <span>The game runs unchanged; this app shell is ready to grow around it.</span>
      </footer>
    </main>
  );
}
