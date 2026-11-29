import { cn } from '@/lib/cn'
import { phoneDigits } from '@/lib/format'

/**
 * Mobile number (PhoneInput.dc.html): a fixed "+63" prefix, then the 10 digits after it (9XXXXXXXXX). Only digits stay
 * in the field; a pasted 0917… or +63 917… number is trimmed to those 10 digits. Works with `register` or controlled.
 * `className` styles the frame (margins); every other prop goes to the input.
 * @param {{ invalid?: boolean } & React.InputHTMLAttributes<HTMLInputElement>} props
 */
export function PhoneInput({ className, invalid, onChange, ...props }) {
  const keepDigits = (e) => {
    const digits = phoneDigits(e.target.value)
    if (digits !== e.target.value) e.target.value = digits
    onChange?.(e)
  }
  return (
    <div
      className={cn(
        'flex min-h-11 items-stretch overflow-hidden rounded-control border bg-white focus-within:border-roast focus-within:ring-3 focus-within:ring-roast/18',
        invalid ? 'border-danger-strong' : 'border-sand-strong',
        className,
      )}
    >
      <span aria-hidden="true" className="flex shrink-0 items-center border-r border-sand bg-cream px-3 text-sm font-medium text-ink-2">
        +63
      </span>
      {/* No maxLength: the browser would cut a pasted 0917… number before keepDigits trims the 0. */}
      <input
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="9XX XXX XXXX"
        aria-invalid={invalid || undefined}
        className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-ink outline-none placeholder:text-ink-4"
        onChange={keepDigits}
        {...props}
      />
    </div>
  )
}
