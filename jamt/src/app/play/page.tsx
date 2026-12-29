import Link from "next/link";
import styles from "./play.module.css";

export const metadata = {
  title: "Mission in Progress | JAMT",
};

export default function PlayPage() {
  return (
    <main className={styles.shell}>
      <header className={styles.toolbar}>
        <Link className={styles.backLink} href="/">
          <span aria-hidden="true">&lt;-</span>
          Mission control
        </Link>
        <span className={styles.missionName}>MARS OUTPOST</span>
        <span className={styles.state}>
          <span aria-hidden="true" />
          LIVE SIMULATION
        </span>
      </header>
      <iframe
        className={styles.game}
        src="/game.html"
        title="Mars Outpost Junior Astronaut Mission Trainer"
        allow="fullscreen; gamepad"
      />
    </main>
  );
}
