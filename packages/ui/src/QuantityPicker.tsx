import { MAX_QUANTITY, MIN_QUANTITY } from '@flora/store';
import { Icon } from './Icon.js';

export interface QuantityPickerProps {
  /** Product name, used in the button labels. */
  name: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}

const stepClass =
  'ui:grid ui:size-11 ui:place-items-center ui:rounded-full ui:text-leaf-700 ui:hover:bg-leaf-100 ui:disabled:cursor-not-allowed ui:disabled:opacity-40';

export function QuantityPicker({
  name,
  value,
  onChange,
  max = MAX_QUANTITY,
}: QuantityPickerProps) {
  return (
    <div
      role="group"
      aria-label={`Quantity of ${name}`}
      className="ui:inline-flex ui:items-center ui:rounded-full ui:border ui:border-sand ui:bg-white"
    >
      <button
        type="button"
        className={stepClass}
        aria-label={`Decrease quantity of ${name}`}
        disabled={value <= MIN_QUANTITY}
        onClick={() => onChange(value - 1)}
      >
        <Icon name="minus" size={16} />
      </button>
      <output
        aria-live="polite"
        className="ui:min-w-8 ui:text-center ui:font-semibold ui:tabular-nums"
      >
        {value}
      </output>
      <button
        type="button"
        className={stepClass}
        aria-label={`Increase quantity of ${name}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
