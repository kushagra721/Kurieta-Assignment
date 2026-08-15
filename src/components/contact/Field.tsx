import { useId, useState, type ChangeEvent, type FocusEvent } from 'react'

interface FieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  type?: 'text' | 'email'
  multiline?: boolean
  required?: boolean
  autoComplete?: string
  className?: string
}

/**
 * A single form field.
 *
 * The label is a real `<label>` that animates into the position a placeholder
 * would occupy — so it reads as a floating label but never disappears once the
 * field has content, which is the failure mode of placeholder-as-label. The
 * underline draws from the centre on focus, and errors are wired through
 * `aria-describedby` / `aria-invalid` so they are announced rather than merely
 * shown in red.
 */
export function Field({
  label,
  name,
  value,
  onChange,
  onBlur,
  error,
  type = 'text',
  multiline = false,
  required = false,
  autoComplete,
  className = '',
}: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const [focused, setFocused] = useState(false)

  const floated = focused || value.length > 0

  const handleFocus = () => setFocused(true)
  const handleBlur = (event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFocused(false)
    if (event.target.value !== value) onChange(event.target.value)
    onBlur?.()
  }
  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange(event.target.value)

  const controlProps = {
    id,
    name,
    value,
    required,
    autoComplete,
    onFocus: handleFocus,
    onBlur: handleBlur,
    onChange: handleChange,
    'aria-invalid': Boolean(error) || undefined,
    'aria-describedby': error ? errorId : undefined,
    className:
      'peer w-full resize-none border-0 bg-transparent px-0 pb-3 pt-7 text-[1.0625rem] text-paper outline-none placeholder:text-transparent',
  }

  // The control and its underline share an inner positioning context. Anchored
  // to the outer wrapper instead, the underline would be pushed below the
  // error message the moment one appeared — leaving the rule floating under
  // the text rather than under the field.
  return (
    <div className={className}>
      <div className="relative">
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-0 origin-left transition-all duration-300 ease-out-quint ${
            floated
              ? 'top-0 text-[0.6875rem] uppercase tracking-[0.18em] text-ink-300'
              : 'top-6 text-[1.0625rem] text-ink-300'
          }`}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-spark-500">
              {' '}
              *
            </span>
          )}
        </label>

        {multiline ? (
          <textarea {...controlProps} rows={3} />
        ) : (
          <input {...controlProps} type={type} />
        )}

        {/* Two-layer underline: a static rule, plus a focus rule that scales
            out from the centre. Transform-only, so it costs nothing. */}
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 h-px ${error ? 'bg-spark-500' : 'bg-ink-700'}`}
        >
          <span
            className={`absolute inset-0 origin-center bg-paper transition-transform duration-500 ease-out-expo ${
              focused ? 'scale-x-100' : 'scale-x-0'
            }`}
          />
        </span>
      </div>

      {error && (
        <p id={errorId} className="mt-2 text-[0.8125rem] text-spark-400">
          {error}
        </p>
      )}
    </div>
  )
}
