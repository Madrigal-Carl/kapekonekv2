import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { UsernameField } from '@/components/auth/UsernameField'
import { TermsModal } from '@/components/legal/TermsModal'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { IconChevronLeft, IconCircleAlert } from '@/components/ui/icons'
import { FieldHint, Input, Label } from '@/components/ui/Input'
import { PasswordInput, PasswordRule } from '@/components/ui/PasswordInput'
import { RadioCard } from '@/components/ui/RadioCard'
import { useRegister } from '@/hooks/useAuth'
import { USERNAME_INPUT, useUsernameStatus } from '@/hooks/useUsernameStatus'
import { AuthHeading, AuthLayout } from '@/layouts/AuthLayout'
import { applyServerErrors, errorMessage } from '@/lib/applyServerErrors'
import { cn } from '@/lib/cn'
import { registerSchema } from '@/schemas/auth.schema'
import { PASSWORD_RULE } from '@/schemas/rules'
import { PhoneInput } from '@/components/ui/PhoneInput'

const PANEL = {
  eyebrow: 'Join KapeKonek',
  title: 'Buy Marinduque coffee, or sell your harvest to Kaluppa.',
  text: 'Only the basics now. You can finish your profile later.',
  lines: 4,
  plant: true,
}

const ROLES = [
  { value: 'buyer', title: 'Buy coffee', description: 'Order coffee for delivery or pickup.' },
  { value: 'farmer', title: 'Sell as a farmer', description: 'Record your farms and sell beans to Kaluppa. Verify your email to start.' },
]

const FIELDS = ['firstName', 'middleName', 'lastName', 'username', 'email', 'contactNumber', 'password', 'role', 'acceptTerms']
const docLink = 'h-auto border-0 p-0 align-baseline text-[13.5px] font-semibold text-roast underline underline-offset-2 hover:text-roast-hover'

export function Register() {
  const signup = useRegister()
  const [showPasswords, setShowPasswords] = useState(false)
  const [terms, setTerms] = useState(null) // which tab TermsModal opens on, or null
  const { register, control, handleSubmit, setValue, setError, formState: { errors, isSubmitted } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'buyer', firstName: '', middleName: '', lastName: '', username: '', email: '', contactNumber: '', password: '', confirmPassword: '', acceptTerms: false },
  })
  const [role, firstName, lastName, username, password] = useWatch({ control, name: ['role', 'firstName', 'lastName', 'username', 'password'] })
  const status = useUsernameStatus(username, errors.username?.message)

  // GuestRoute sends buyers to verify their email and farmers to their dashboard once the session is set.
  // The API's schema drops confirmPassword; only farmers send a contact number.
  const onSubmit = ({ contactNumber, ...values }) =>
    signup.mutate(values.role === 'farmer' ? { ...values, contactNumber } : values, { onError: (error) => applyServerErrors(error, setError, FIELDS) })
  const formError = signup.isError && !Object.keys(signup.error.response?.data?.errors ?? {}).length ? errorMessage(signup.error) : null

  return (
    <AuthLayout panel={PANEL}>
      <Link to="/" className="inline-flex items-center gap-1 text-[13px] text-ink-3 no-underline">
        <IconChevronLeft aria-hidden="true" className="size-4" strokeWidth={2} />
        Back to KapeKonek
      </Link>
      <AuthHeading className="mt-7" eyebrow="Create account" title="Create your account" />

      {formError && <Alert tone="danger" className="mt-6">{formError}</Alert>}

      <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-[18px]">
        <fieldset className="m-0 border-0 p-0">
          <legend className="p-0 text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-2">I want to</legend>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {ROLES.map((r) => (
              <RadioCard key={r.value} value={r.value} checked={role === r.value} title={r.title} description={r.description} {...register('role')} />
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-3">
          <div>
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" autoComplete="given-name" className="mt-2" invalid={Boolean(errors.firstName)} aria-describedby="firstName-error" {...register('firstName')} />
            <FieldHint id="firstName-error" error={errors.firstName?.message} />
          </div>
          <div>
            <Label htmlFor="middleName">
              Middle <span className="normal-case tracking-normal text-ink-4">(optional)</span>
            </Label>
            <Input id="middleName" autoComplete="additional-name" className="mt-2" invalid={Boolean(errors.middleName)} aria-describedby="middleName-error" {...register('middleName')} />
            <FieldHint id="middleName-error" error={errors.middleName?.message} />
          </div>
          <div>
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" autoComplete="family-name" className="mt-2" invalid={Boolean(errors.lastName)} aria-describedby="lastName-error" {...register('lastName')} />
            <FieldHint id="lastName-error" error={errors.lastName?.message} />
          </div>
        </div>

        <UsernameField
          id="username"
          value={username}
          status={status}
          firstName={firstName}
          lastName={lastName}
          onPick={(name) => setValue('username', name, { shouldValidate: true })}
          registration={register('username', USERNAME_INPUT)}
        />

        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="mt-2" invalid={Boolean(errors.email)} aria-describedby="email-error" {...register('email')} />
          <FieldHint id="email-error" error={errors.email?.message} />
        </div>

        {role === 'farmer' && (
          <div>
            <Label htmlFor="contactNumber">Contact number</Label>
            <PhoneInput id="contactNumber" className="mt-2" invalid={Boolean(errors.contactNumber)} aria-describedby="contactNumber-error" {...register('contactNumber')} />
            <FieldHint id="contactNumber-error" error={errors.contactNumber?.message} />
          </div>
        )}

        <div>
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            className="mt-2"
            show={showPasswords}
            onToggle={() => setShowPasswords((v) => !v)}
            toggleLabel={['Show passwords', 'Hide passwords']}
            invalid={Boolean(errors.password)}
            aria-describedby="pw-rule"
            {...register('password')}
          />
          {errors.password && errors.password.message !== PASSWORD_RULE ? (
            <FieldHint id="pw-rule" error={errors.password.message} />
          ) : (
            <PasswordRule id="pw-rule" value={password} invalid={Boolean(errors.password)} />
          )}
        </div>

        <div>
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            type={showPasswords ? 'text' : 'password'}
            autoComplete="new-password"
            className="mt-2"
            invalid={Boolean(errors.confirmPassword)}
            aria-describedby="confirmPassword-error"
            {...register('confirmPassword')}
          />
          <FieldHint id="confirmPassword-error" error={errors.confirmPassword?.message} />
        </div>

        <div>
          <div className="flex items-start gap-2.5">
            <input
              id="acceptTerms"
              type="checkbox"
              className={cn('mt-0.5 size-[18px] shrink-0 rounded-[3px] accent-roast', errors.acceptTerms && 'outline-2 outline-offset-2 outline-danger')}
              aria-invalid={Boolean(errors.acceptTerms) || undefined}
              aria-describedby="acceptTerms-error"
              {...register('acceptTerms')}
            />
            <span className="text-[13.5px] leading-[1.55] text-ink">
              <label htmlFor="acceptTerms" className="cursor-pointer">I agree to KapeKonek’s</label>{' '}
              <Button variant="bare" onClick={() => setTerms('terms')} className={docLink}>Terms and Conditions</Button>
              {' and '}
              <Button variant="bare" onClick={() => setTerms('privacy')} className={docLink}>Privacy Policy</Button>.
            </span>
          </div>
          {errors.acceptTerms && (
            <p id="acceptTerms-error" role="alert" className="m-0 ml-7 mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-danger-ink">
              <IconCircleAlert aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2.2} />
              {errors.acceptTerms.message}
            </p>
          )}
        </div>

        <Button size="lg" type="submit" loading={signup.isPending}>
          Create account
        </Button>
      </form>
      {terms && <TermsModal
        key={terms}
        open
        tab={terms}
        onClose={() => setTerms(null)}
        onAgree={() => {
          setValue('acceptTerms', true, { shouldValidate: isSubmitted })
          setTerms(null)
        }}
      />}
      <p className="mt-[22px] border-t border-sand-soft pt-[18px] text-center text-sm text-ink-2">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold no-underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
