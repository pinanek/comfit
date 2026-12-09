import * as Select from "@kobalte/core/select";
import Check from "@lucide/solid/icons/check";
import ChevronDown from "@lucide/solid/icons/chevron-down";
import { createMemo, createSignal } from "solid-js";
import styles from "./select-field.module.css";

interface Option<Value extends string> {
  value: Value;
  label: string;
}

export function SelectField<Value extends string>(props: {
  label: string;
  compact?: boolean;
  items: Option<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
}) {
  const selected = createMemo(() => props.items.find((item) => item.value === props.value));
  const [pointerOpen, setPointerOpen] = createSignal(false, { name: "selectPointerOpen" });

  return (
    <Select.Root<Option<Value>>
      class={styles.field}
      data-compact={props.compact ? "" : undefined}
      options={props.items}
      optionValue="value"
      optionTextValue="label"
      value={selected()}
      onChange={(next) => {
        if (next) props.onValueChange(next.value);
      }}
      onOpenChange={(open) => {
        if (!open) setPointerOpen(false);
      }}
      placement="bottom-start"
      gutter={6}
      overflowPadding={12}
      fitViewport
      itemComponent={(item) => (
        <Select.Item item={item.item} class={styles.selectItem}>
          <Select.ItemLabel>{item.item.rawValue.label}</Select.ItemLabel>
          <Select.ItemIndicator class={styles.selectIcon}>
            <Check size={16} aria-hidden="true" />
          </Select.ItemIndicator>
        </Select.Item>
      )}
    >
      <Select.Label class={props.compact ? styles.hiddenLabel : undefined}>{props.label}</Select.Label>
      <Select.Trigger
        class={[styles.control, styles.selectTrigger]}
        onPointerDown={() => setPointerOpen(true)}
        onKeyDown={() => setPointerOpen(false)}
      >
        <Select.Value class={styles.selectValue}>{selected()?.label}</Select.Value>
        <Select.Icon class={styles.selectIcon}>
          <ChevronDown size={props.compact ? 12 : 16} aria-hidden="true" />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content class={styles.selectPopup} data-pointer-open={pointerOpen() ? "" : undefined}>
          <Select.Listbox />
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
