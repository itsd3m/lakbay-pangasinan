import type { ColorToken } from './tokens';
import styles from './ColorSwatch.module.css';

/** Shows one colour token: the colour, its name, CSS variable, hex value and where it is used. */
export function ColorSwatch({ token }: { token: ColorToken }) {
  return (
    <figure className={styles.swatch}>
      <div className={styles.chip} style={{ background: `var(${token.cssVar})` }} aria-hidden="true" />
      <figcaption className={styles.caption}>
        <strong className={styles.name}>{token.name}</strong>
        <code className={styles.code}>{token.cssVar}</code>
        <code className={styles.code}>{token.hex}</code>
        <span className={styles.usage}>{token.usage}</span>
      </figcaption>
    </figure>
  );
}
