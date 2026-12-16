interface RangeInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  id: string;
}

export function RangeInput({ label, value, min, max, step, onChange, id }: RangeInputProps) {
  return (
    <input
      id={id}
      aria-label={`${label} slider`}
      className="range-input mt-3 w-full cursor-pointer"
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    />
  );
}
