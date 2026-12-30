export default function FormField({
  id,
  label,
  required = false,
  icon: Icon,
  error,
  hint,
  children,
  className = '',
}) {
  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 flex items-center gap-2 text-[12.5px] font-bold text-[#082B59]"
        >
          {Icon && (
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#EAF3FF] text-[#126BC5]"
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
          )}
          <span className="leading-tight">
            {label}
            {required && (
              <span className="ml-0.5 text-[#DC2626]" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </label>
      )}

      {children}

      {hint && !error && (
        <p className="mt-1 text-[11px] text-[#5A708D]">{hint}</p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-[11.5px] font-medium leading-snug text-[#DC2626]"
        >
          {error}
        </p>
      )}
    </div>
  )
}
