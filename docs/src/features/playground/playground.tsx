import * as Tabs from "@kobalte/core/tabs";
import Check from "@lucide/solid/icons/check";
import Rainbow from "@lucide/solid/icons/rainbow";
import RotateCcw from "@lucide/solid/icons/rotate-ccw";
import { CodeBlock } from "@pinanek/docskit/mdx";
import { createMemo, createSignal, onSettled, Show } from "solid-js";
import { SelectField } from "../../components/select-field";
import { Editor } from "./editor";
import { type LanguageId, languages } from "./languages";
import styles from "./playground.module.css";
import type { PlaygroundTheme } from "./themes";
import { usePlaygroundEngine } from "./use-playground-engine";

const outputFormats = [
  { value: "html", label: "HTML", description: "Generated HTML" },
  { value: "tokens", label: "Tokens", description: "Token JSON" },
] as const;

export function Playground(props: { themes: PlaygroundTheme[] }) {
  const [language, setLanguage] = createSignal<LanguageId>("rust", { name: "playgroundLanguage" });
  const [sources, setSources] = createSignal(
    Object.fromEntries(languages.map(({ id, sample }) => [id, sample])) as Record<LanguageId, string>,
    { name: "playgroundSources" },
  );
  const [themeId, setThemeId] = createSignal("catppina-dark", { name: "playgroundTheme" });
  const [rainbow, setRainbow] = createSignal(true, { name: "playgroundRainbow" });
  const [highlightedLines, setHighlightedLines] = createSignal<number[]>([], { name: "playgroundHighlightedLines" });
  const [view, setView] = createSignal("html", { name: "playgroundOutputView" });
  const [loaded, setLoaded] = createSignal(false, { name: "playgroundExampleLoaded" });
  const [pointerLoad, setPointerLoad] = createSignal(false, { name: "playgroundPointerLoad" });
  let loadTimer: ReturnType<typeof setTimeout> | undefined;
  const source = createMemo(() => sources()[language()]);
  const theme = createMemo(() => props.themes.find(({ id }) => id === themeId())?.theme);
  const { highlighting, output, error, pending, retry } = usePlaygroundEngine(() => ({
    source: source(),
    language: language(),
    theme: theme(),
    rainbow: rainbow(),
    highlightedLines: highlightedLines(),
  }));

  const updateSource = (id: LanguageId, value: string) => {
    setSources((previous) => previous[id] === value ? previous : { ...previous, [id]: value });
  };

  const editorHighlighting = createMemo(() => {
    const current = highlighting();
    return !error() && current?.language === language() ? current : null;
  });

  const toggleLine = (line: number) => {
    setHighlightedLines((previous) => {
      const selected = new Set(previous);
      if (selected.has(line)) selected.delete(line);
      else selected.add(line);
      return [...selected].sort((left, right) => left - right);
    });
  };

  onSettled(() => () => clearTimeout(loadTimer));

  const loadLabel = () => loaded() ? "Example loaded" : "Load example";

  return (
    <div class={styles.playground}>
      <div class={styles.intro}>
        <h1>Playground</h1>
        <p>Edit code and inspect Comfit’s HTML and tokens. Everything runs in your browser.</p>
      </div>

      <div class={styles.workspace}>
        <section class={styles.pane} aria-label="Source code">
          <div class={styles.paneHeader}>
            <SelectField
              compact
              label="Theme"
              items={props.themes.map(({ id, theme }) => ({ value: id, label: theme.name ?? id }))}
              value={themeId()}
              onValueChange={setThemeId}
            />
            <button
              type="button"
              class={styles.rainbowToggle}
              aria-label="Rainbow brackets"
              aria-pressed={rainbow() ? "true" : "false"}
              title="Rainbow brackets"
              onClick={() => setRainbow((previous) => !previous)}
            >
              <Rainbow size={14} aria-hidden="true" />
              <span>Rainbow</span>
            </button>
            <SelectField
              compact
              label="Language"
              items={languages.map(({ id, name }) => ({ value: id, label: name }))}
              value={language()}
              onValueChange={setLanguage}
            />
          </div>
          <div class={styles.editorBody}>
            <button
              type="button"
              class={styles.resetButton}
              aria-label={loadLabel()}
              title={loadLabel()}
              data-loaded={loaded() ? "" : undefined}
              data-pointer-load={pointerLoad() ? "" : undefined}
              onClick={(event) => {
                clearTimeout(loadTimer);
                const id = language();
                updateSource(id, languages.find((entry) => entry.id === id)!.sample);
                setPointerLoad(event.detail > 0);
                setLoaded(true);
                loadTimer = setTimeout(() => setLoaded(false), 2000);
              }}
            >
              <span class={[styles.resetIcon, styles.resetIdle]} aria-hidden="true">
                <RotateCcw size={16} />
              </span>
              <span class={[styles.resetIcon, styles.resetSuccess]} aria-hidden="true">
                <Check size={16} />
              </span>
            </button>
            <output class={styles.status}>{loaded() ? "Example loaded" : ""}</output>
            <Show when={language()} keyed>
              {(id) => (
                <Editor
                  value={sources()[id]}
                  onChange={(value) => updateSource(id, value)}
                  onToggleLine={toggleLine}
                  highlighting={editorHighlighting()}
                />
              )}
            </Show>
          </div>
        </section>

        <Tabs.Root class={styles.pane} value={view()} onChange={setView}>
          <div class={styles.outputHeader}>
            <Tabs.List class={styles.tabs} aria-label="Output format">
              {outputFormats.map(({ value, label }) => (
                <Tabs.Trigger class={styles.tab} value={value}>{label}</Tabs.Trigger>
              ))}
            </Tabs.List>
          </div>
          <div class={styles.outputBody}>
            <div class={styles.output} aria-busy={pending() === false ? "false" : "true"}>
              <Show
                when={!error()}
                fallback={
                  <div class={styles.message} role="alert">
                    <p>{error()}</p>
                    <button type="button" class={styles.action} onClick={retry}>
                      Try again
                    </button>
                  </div>
                }
              >
                <Show when={output()} fallback={<p class={styles.message}>Loading the highlighting engine…</p>}>
                  {(result) =>
                    outputFormats.map(({ value, description }) => (
                      <Tabs.Content value={value} class={styles.raw}>
                        <CodeBlock
                          data-code={result()[value]}
                          data-language={value === "tokens" ? "json" : "html"}
                          class={styles.rawCode}
                          aria-label={description}
                        >
                          <code>{result()[value]}</code>
                        </CodeBlock>
                      </Tabs.Content>
                    ))}
                </Show>
              </Show>
            </div>
          </div>
        </Tabs.Root>
      </div>
    </div>
  );
}
