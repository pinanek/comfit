import { animate } from "animejs/animation";
import { createEffect, createSignal, createUniqueId } from "solid-js";
import { calloutSpring } from "../../lib/motion";
import styles from "./sample-code.module.css";

const initial = {
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  labelX: 0,
  labelY: 0,
  labelWidth: 0,
  labelHeight: 0,
  railX: 0,
  routeY: 0,
  opacity: 0,
};

export function TokenCallout(props: {
  label: string;
  role: number;
  animate: boolean;
}) {
  let labelElement: HTMLDivElement | undefined;
  let positioned = false;
  let animation: ReturnType<typeof animate> | undefined;
  const markerId = createUniqueId();
  const geometry = { ...initial };
  const [motion, setMotion] = createSignal(initial, { name: "tokenCalloutGeometry" });

  createEffect(() => ({ role: props.role, animateCallout: props.animate }), ({ role, animateCallout }) => {
    const element = labelElement?.parentElement;
    const pre = element?.querySelector("pre");
    if (!element || !labelElement || !pre) return;
    const label = labelElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lifecycle = new AbortController();
    const scheduled = { frame: 0 };
    const measure = () => {
      scheduled.frame = 0;
      const token = element.querySelector<HTMLElement>("[data-focused]");
      if (!token) return;
      const bounds = element.getBoundingClientRect();
      const target = token.getBoundingClientRect();
      const labelBounds = label.getBoundingClientRect();
      const viewport = pre.getBoundingClientRect();
      if (!bounds.width || !labelBounds.width) {
        animation?.cancel();
        geometry.opacity = 0;
        setMotion({ ...geometry });
        return;
      }

      const lineHeight = Number.parseFloat(getComputedStyle(token.parentElement!).lineHeight);
      const narrow = window.matchMedia("(width < 35rem)").matches;
      const sourceRight = Math.max(
        ...Array.from(
          element.querySelectorAll("[data-embedded] > span"),
          (span) => span.getBoundingClientRect().right - bounds.left,
        ),
      );
      const labelX = narrow
        ? 24
        : Math.min(bounds.width - labelBounds.width - 24, Math.max(bounds.width * 0.58, sourceRight + 32));
      const labelY = narrow
        ? bounds.height - labelBounds.height - 20
        : Math.max(
          44,
          Math.min(
            bounds.height - labelBounds.height - 16,
            target.top - bounds.top + target.height / 2 + [-2, 0, 3.25][role]! * lineHeight - labelBounds.height / 2,
          ),
        );
      const visible = target.left >= viewport.left + 4 && target.right <= viewport.right - 4;

      const next = {
        x: target.left - bounds.left - 4,
        y: target.top - bounds.top - 4,
        width: target.width + 8,
        height: target.height + 8,
        labelX,
        labelY,
        labelWidth: labelBounds.width,
        labelHeight: labelBounds.height,
        railX: narrow ? 12 : labelX + labelBounds.width + 12,
        // Route through the blank line below the binding, clear of the source and line number.
        routeY: target.bottom - bounds.top + lineHeight * (narrow ? 1 : 0.65),
        opacity: visible ? 1 : 0,
      };

      animation?.cancel();
      if (animateCallout && !reducedMotion.matches && positioned) {
        animation = animate(geometry, { ...next, ease: calloutSpring, onUpdate: () => setMotion({ ...geometry }) });
      } else {
        Object.assign(geometry, next);
        setMotion({ ...geometry });
      }
      positioned = true;
    };
    const schedule = () => {
      if (!lifecycle.signal.aborted && !scheduled.frame) scheduled.frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    observer.observe(label);
    reducedMotion.addEventListener("change", schedule);
    pre.addEventListener("scroll", schedule, { passive: true });
    void document.fonts.ready.then(schedule);
    schedule();

    return () => {
      lifecycle.abort();
      observer.disconnect();
      reducedMotion.removeEventListener("change", schedule);
      animation?.cancel();
      pre.removeEventListener("scroll", schedule);
      cancelAnimationFrame(scheduled.frame);
    };
  });

  const connector = () => {
    const { x, y, width, height, labelX, labelY, labelWidth, labelHeight, railX, routeY } = motion();
    const startX = railX > labelX ? labelX + labelWidth + 6 : labelX - 6;
    return `M ${startX} ${labelY + labelHeight / 2} H ${railX} V ${routeY} H ${x + width / 2} V ${y + height + 3}`;
  };

  return (
    <>
      <svg class={styles.roleOverlay} aria-hidden="true" style={{ opacity: motion().opacity }}>
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M 1 1 L 9 5 L 1 9 Z" fill="currentColor" />
          </marker>
        </defs>
        <rect
          class={styles.focusBox}
          x={motion().x}
          y={motion().y}
          width={motion().width}
          height={motion().height}
          rx="3"
        />
        <path class={styles.roleConnector} d={connector()} marker-end={`url(#${markerId})`} />
      </svg>
      <div
        ref={(element) => {
          labelElement = element;
        }}
        class={styles.roleLabel}
        aria-hidden="true"
        style={{
          opacity: motion().opacity,
          transform: `translate3d(${motion().labelX}px, ${motion().labelY}px, 0)`,
        }}
      >
        {props.label}
      </div>
    </>
  );
}
