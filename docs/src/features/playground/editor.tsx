import { EditorState } from "@codemirror/state";
import { keymap, lineNumbers } from "@codemirror/view";
import { basicSetup, EditorView } from "codemirror";
import { createEffect, onSettled } from "solid-js";
import { comfitHighlighting, highlightingFromHtml, setHighlighting } from "./highlighting";
import styles from "./playground.module.css";

export function Editor(props: {
  value: string;
  onChange: (value: string) => void;
  onToggleLine: (line: number) => void;
  highlighting: { source: string; html: string } | null;
}) {
  let host: HTMLDivElement;
  let view: EditorView | undefined;
  let syncingSource = false;

  const mount = (value: string) =>
    new EditorView({
      parent: host,
      doc: value,
      extensions: [
        basicSetup,
        lineNumbers({
          domEventHandlers: {
            mousedown: (editor, line, event) => {
              if (!(event instanceof MouseEvent) || event.button !== 0) return false;
              props.onToggleLine(editor.state.doc.lineAt(line.from).number);
              return true;
            },
          },
        }),
        keymap.of([{
          key: "Mod-Shift-l",
          run: (editor) => {
            props.onToggleLine(editor.state.doc.lineAt(editor.state.selection.main.head).number);
            return true;
          },
        }]),
        EditorState.tabSize.of(2),
        comfitHighlighting,
        EditorView.contentAttributes.of({
          "aria-label": "Source code",
          "aria-description": "Click line numbers or press Ctrl/Command+Shift+L to toggle line highlighting.",
          "aria-keyshortcuts": "Control+Shift+L Meta+Shift+L",
          spellcheck: "false",
          autocapitalize: "off",
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !syncingSource) props.onChange(update.state.doc.toString());
        }),
      ],
    });
  onSettled(() => () => view?.destroy());

  createEffect(() => ({ value: props.value, highlighting: props.highlighting }), ({ value, highlighting }) => {
    const editor = view ??= mount(value);
    if (editor.state.doc.toString() !== value) {
      syncingSource = true;
      try {
        editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
      } finally {
        syncingSource = false;
      }
    }

    if (!highlighting) {
      editor.dispatch({ effects: setHighlighting.of(null) });
    } else if (highlighting.source === editor.state.doc.toString()) {
      editor.dispatch({ effects: setHighlighting.of(highlightingFromHtml(highlighting.html, editor.state.doc)) });
    }
  });

  return (
    <div
      ref={(element) => {
        host = element;
      }}
      class={styles.editor}
    />
  );
}
