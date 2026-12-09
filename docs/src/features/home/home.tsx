import { Link } from "@pinanek/docskit/link";
import { components } from "@pinanek/docskit/mdx";
import { Metadata } from "@pinanek/docskit/metadata";
import { site } from "../../site";
import { playgroundThemes } from "../playground/themes";
import { HomeStory } from "./home-story";
import styles from "./home.module.css";
import HomeResources from "./resources.md";

export default function Home() {
  return (
    <div class={styles.home}>
      <Metadata />
      <header class={styles.intro}>
        <h1>Code has structure. Make it visible.</h1>
        <p>{site.description}</p>
        <p>Turn source code into highlighted tokens, HTML, or terminal output.</p>
        <div class={styles.actions}>
          <Link to="/playground">Try the playground</Link>
          <Link to="/docs">Read the docs</Link>
        </div>
      </header>

      <HomeStory themes={playgroundThemes.filter(({ id }) => id === "catppina-light" || id === "catppina-dark")} />

      <div class={styles.resources}>
        <HomeResources components={{ ...components, Link }} />
      </div>

      <section class={styles.closing} aria-labelledby="home-try-code">
        <h2 id="home-try-code">Try your own code.</h2>
        <p>Pick a language, paste a snippet, and see what Comfit highlights.</p>
        <Link to="/playground">Open the playground</Link>
        <nav class={styles.references} aria-label="API references">
          <Link to="/api-references/rust">Rust</Link>
          <Link to="/api-references/javascript/node">JavaScript</Link>
          <Link to="/api-references/python">Python</Link>
        </nav>
      </section>
    </div>
  );
}
