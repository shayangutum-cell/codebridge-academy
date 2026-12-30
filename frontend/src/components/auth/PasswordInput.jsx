import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder = 'Password',
  autoComplete = 'current-password',
  hasLeadingIcon = false,
  hasError = false,
  describedBy,
}) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      {hasLeadingIcon && (
        <Lock
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#126BC5]"
          strokeWidth={2.2}
        />
      )}

      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={hasError}
        aria-describedby={describedBy}
        className={`w-full rounded-xl border bg-[#FAFCFF] py-2.5 pr-10 text-[13.5px] text-[#082B59] placeholder-[#7B92B0] transition-colors focus:bg-white focus:outline-none focus:ring-2 ${
          hasLeadingIcon ? 'pl-10' : 'pl-3.5'
        } ${
          hasError
            ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/15'
            : 'border-[#DCE6F5] hover:border-[#B6CEF0] focus:border-[#126BC5] focus:ring-[#126BC5]/15'
        }`}
      />

      <button
        type="button"
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute right-2.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#5A708D] transition-colors hover:bg-[#EAF3FF] hover:text-[#126BC5]"
      >
        {visible ? (
          <EyeOff className="h-4 w-4" />
        ) : (
          <Eye className="h-4 w-4" />
        )}
      </button>
    </div>
  )
}
