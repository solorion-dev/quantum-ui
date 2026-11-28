/* ------------------------------------------------------------------ */
/*  Validated forms — React Hook Form (MIT) + Zod (MIT) bound to the    */
/*  kit's own controls.                                                 */
/*                                                                     */
/*  const schema = z.object({ email: z.email(), name: z.string().min(2) }) */
/*  const form = useZodForm(schema, { defaultValues })                   */
/*  <Form form={form} onSubmit={save}>                                   */
/*    <FormField name="email" label="Email" type="email" />              */
/*    <FormField name="role" label="Role" control="select" options={…} /> */
/*    <FormSubmit>Save</FormSubmit>                                       */
/*  </Form>                                                              */
/* ------------------------------------------------------------------ */
import { useForm, FormProvider, Controller, useFormContext, useFormState } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Field, Input, Textarea, InputGroup, Button, Alert, cx } from './core'
import { Select, Checkbox, Switch, RadioGroup, Slider, Segmented, DatePicker, OtpInput } from './forms'

export { z } from 'zod'

export function useZodForm(schema, options = {}) {
  return useForm({ resolver: zodResolver(schema), mode: 'onTouched', ...options })
}

const getPath = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj)

/** Wraps <form>, provides context, maps thrown errors to a root error. */
export function Form({ form, onSubmit, children, className = 'stack', ...p }) {
  const submit = form.handleSubmit(async (values) => {
    try { await onSubmit?.(values, form) } catch (e) {
      // Server-side field errors: throw { fields: { email: 'Taken' } }
      if (e?.fields) Object.entries(e.fields).forEach(([name, message]) => form.setError(name, { message }))
      else form.setError('root.server', { message: e?.message || 'Something went wrong' })
    }
  })
  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={submit} className={className} {...p}>{children}</form>
    </FormProvider>
  )
}

/**
 * One labelled, validated control.
 * control: input | number | textarea | select | checkbox | switch | radio | slider | segmented | date | otp
 */
export function FormField({ name, label, hint, extra, control = 'input', options, icon, description, className, ...rest }) {
  const { control: c, formState: { errors } } = useFormContext()
  const error = getPath(errors, name)?.message
  const id = `f-${name.replace(/\./g, '-')}`
  const inline = control === 'checkbox' || control === 'switch'

  const render = ({ field }) => {
    const invalid = error ? true : undefined
    switch (control) {
      case 'textarea':
        return <Textarea id={id} aria-invalid={invalid} {...rest} {...field} value={field.value ?? ''} />
      case 'number':
        return <Input id={id} type="number" inputMode="decimal" aria-invalid={invalid} {...rest} name={field.name} ref={field.ref} onBlur={field.onBlur}
          value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? undefined : e.target.valueAsNumber)} />
      case 'select':
        return <Select id={id} options={options} value={field.value} onValueChange={(v) => { field.onChange(v); field.onBlur() }} {...rest} />
      case 'checkbox':
        return <Checkbox id={id} label={label} description={description} checked={!!field.value} onCheckedChange={(v) => { field.onChange(!!v); field.onBlur() }} />
      case 'switch':
        return <Switch id={id} label={label} description={description} checked={!!field.value} onCheckedChange={(v) => { field.onChange(v); field.onBlur() }} />
      case 'radio':
        return <RadioGroup name={name} options={options} value={field.value} onValueChange={(v) => { field.onChange(v); field.onBlur() }} {...rest} />
      case 'segmented':
        return <Segmented options={options} value={field.value} onValueChange={(v) => { field.onChange(v); field.onBlur() }} {...rest} />
      case 'slider':
        return <Slider id={id} value={field.value ?? 0} onValueChange={(v) => field.onChange(v)} aria-label={label} {...rest} />
      case 'date':
        return <DatePicker value={field.value} onChange={(v) => { field.onChange(v); field.onBlur() }} {...rest} />
      case 'otp':
        return <OtpInput value={field.value ?? ''} onChange={field.onChange} {...rest} />
      default: {
        const input = <Input id={id} aria-invalid={invalid} {...rest} {...field} value={field.value ?? ''} />
        return icon ? <InputGroup icon={icon}>{input}</InputGroup> : input
      }
    }
  }

  return (
    <Field label={inline ? undefined : label} hint={error ? undefined : hint} error={error} htmlFor={id} extra={extra} className={cx(className, error && 'has-error')}>
      <Controller name={name} control={c} render={render} />
    </Field>
  )
}

/** Submit button that shows a spinner while submitting. */
export function FormSubmit({ children, requireDirty, ...p }) {
  const { isSubmitting, isDirty } = useFormState()
  return <Button type="submit" variant="primary" loading={isSubmitting} disabled={requireDirty && !isDirty} {...p}>{children}</Button>
}

/** Shows errors set via setError('root.server') or thrown from onSubmit. */
export function FormError() {
  const { errors } = useFormState()
  const msg = errors.root?.server?.message
  return msg ? <Alert tone="danger" title="Couldn’t submit">{msg}</Alert> : null
}
