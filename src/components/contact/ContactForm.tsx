import { useRef, useState, type FormEvent } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { Field } from './Field'

type FieldName = 'name' | 'email' | 'company' | 'project'
type Values = Record<FieldName, string>
type Errors = Partial<Record<FieldName, string>>
type Status = 'idle' | 'submitting' | 'success'

const EMPTY: Values = { name: '', email: '', company: '', project: '' }

// Deliberately permissive: the job of client-side email validation is to catch
// typos, not to police RFC 5322.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.name.trim()) errors.name = 'Please tell us your name.'
  if (!values.email.trim()) errors.email = 'We need an email address to reply to.'
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'That email address looks incomplete.'
  if (values.project.trim().length < 10)
    errors.project = 'A sentence or two about the project helps us point you at the right person.'
  return errors
}

/**
 * The enquiry form.
 *
 * There is no backend in this build, and pretending otherwise would be worse
 * than saying so: the submit runs a real validation pass, shows a genuine
 * pending state, and then tells the visitor plainly that nothing was
 * transmitted, with the mailto as the working route. Validation errors are
 * summarised for screen readers via a live region and focus is moved to the
 * first invalid field, so keyboard users are not left hunting for the problem.
 */
export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({})

  const setValue = (field: FieldName) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    // Clear an error as soon as the visitor starts fixing it, rather than
    // making them submit again to find out.
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleBlur = (field: FieldName) => () => {
    setTouched((current) => ({ ...current, [field]: true }))
    const fieldErrors = validate(values)
    if (fieldErrors[field]) setErrors((current) => ({ ...current, [field]: fieldErrors[field] }))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setTouched({ name: true, email: true, company: true, project: true })

    const firstInvalid = (Object.keys(nextErrors) as FieldName[])[0]
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus()
      return
    }

    setStatus('submitting')
    await new Promise((resolve) => setTimeout(resolve, 900))
    setStatus('success')
  }

  const errorCount = Object.values(errors).filter(Boolean).length

  if (status === 'success') {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-6 border border-ink-700 bg-ink-900 p-8 lg:p-12"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-signal-500">
          <Check aria-hidden="true" className="size-6 text-paper" />
        </span>
        <div className="space-y-3">
          <h3 className="type-h3">Thank you, {values.name.split(' ')[0] || 'there'}.</h3>
          <p className="type-body max-w-[46ch]">
            Your enquiry passed validation and the interface has done everything it would do in
            production. This build is front-end only, so nothing was actually sent — reach us
            directly at{' '}
            <a
              href="mailto:info@kurieta.com"
              className="text-signal-300 underline underline-offset-4"
            >
              info@kurieta.com
            </a>{' '}
            and we will reply within one working day.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setValues(EMPTY)
            setTouched({})
            setStatus('idle')
          }}
        >
          Send another
        </Button>
      </div>
    )
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* Announced only once submission has been attempted. */}
      <p role="alert" className="sr-only">
        {errorCount > 0 && Object.values(touched).some(Boolean)
          ? `${errorCount} field${errorCount === 1 ? '' : 's'} need attention.`
          : ''}
      </p>

      <div className="grid gap-8 sm:grid-cols-2">
        <Field
          label="Name"
          name="name"
          required
          autoComplete="name"
          value={values.name}
          onChange={setValue('name')}
          onBlur={handleBlur('name')}
          error={errors.name}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          value={values.email}
          onChange={setValue('email')}
          onBlur={handleBlur('email')}
          error={errors.email}
        />
      </div>

      <Field
        label="Company"
        name="company"
        autoComplete="organization"
        value={values.company}
        onChange={setValue('company')}
        onBlur={handleBlur('company')}
        error={errors.company}
      />

      <Field
        label="What are you trying to solve?"
        name="project"
        required
        multiline
        value={values.project}
        onChange={setValue('project')}
        onBlur={handleBlur('project')}
        error={errors.project}
      />

      <div className="flex flex-wrap items-center gap-6 pt-2">
        <Button type="submit" disabled={status === 'submitting'} withArrow={status === 'idle'}>
          {status === 'submitting' ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Sending
            </>
          ) : (
            'Start a conversation'
          )}
        </Button>
        <p className="type-meta normal-case tracking-[0.06em] text-ink-400">
          Front-end demo — no data is transmitted.
        </p>
      </div>
    </form>
  )
}
