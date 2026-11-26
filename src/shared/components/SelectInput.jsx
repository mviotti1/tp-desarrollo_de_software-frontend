import { Children, useId, useRef, useState } from "react";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import "../styles/select.css";

const EMPTY = "__empty_option__";

export function SelectInput({
  children,
  value,
  defaultValue,
  onValueChange,
  name,
  required,
  disabled,
  id,
  className = "",
  style,
  ...attributes
}) {
  const options = Children.toArray(children)
    .filter(Boolean)
    .map((option) => ({
      value: String(option.props.value ?? ""),
      label: Children.toArray(option.props.children).join(""),
      disabled: option.props.disabled,
    }));
  const [localValue, setLocalValue] = useState(
    String(defaultValue ?? options[0]?.value ?? ""),
  );
  const [invalid, setInvalid] = useState(false);
  const trigger = useRef(null);
  const errorId = useId();
  const current = value === undefined ? localValue : String(value);
  const placeholder =
    options.find((option) => option.value === "")?.label || "Elegí una opción";
  function change(next) {
    const selected = next === EMPTY ? "" : next;
    setInvalid(false);
    setLocalValue(selected);
    onValueChange?.(selected);
  }
  return (
    <span
      className="select-control"
      style={style}
      onInvalidCapture={(event) => {
        event.preventDefault();
        setInvalid(true);
        trigger.current?.focus();
      }}
    >
      <Select.Root
        value={current}
        onValueChange={change}
        name={name}
        required={required}
        disabled={disabled}
      >
        <Select.Trigger
          ref={trigger}
          id={id}
          className={`select-trigger ${className}`}
          {...attributes}
          aria-invalid={invalid || attributes["aria-invalid"]}
          aria-describedby={
            [attributes["aria-describedby"], invalid ? errorId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
        >
          <Select.Value placeholder={placeholder} />
          <Select.Icon className="select-chevron">
            <ChevronDown size={18} />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            className="select-menu"
            position="popper"
            sideOffset={6}
            collisionPadding={12}
          >
            <Select.ScrollUpButton className="select-scroll">
              <ChevronUp size={16} />
            </Select.ScrollUpButton>
            <Select.Viewport className="select-options">
              {options.map((option) => (
                <Select.Item
                  key={option.value || EMPTY}
                  value={option.value || EMPTY}
                  disabled={option.disabled}
                  textValue={option.label}
                  className="select-option"
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator className="select-check">
                    <Check size={17} />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
            <Select.ScrollDownButton className="select-scroll">
              <ChevronDown size={16} />
            </Select.ScrollDownButton>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
      {invalid && (
        <span className="field-error" id={errorId} role="alert">
          Elegí una opción para continuar.
        </span>
      )}
    </span>
  );
}
