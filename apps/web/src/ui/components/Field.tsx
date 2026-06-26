import { useId } from 'react';

export function Field(props: { label: string; value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{props.label}</label>
      <input id={id} value={props.value} onChange={(e) => props.onChange(e.target.value)} />
    </div>
  );
}
