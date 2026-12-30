export default function FormField({
  id,
  label,
  required = false,
  optionalTag = false,
  icon: Icon,
  error,
  children,
  className = '',
}) {
  return (
    <div className={`flex flex-col ${className}`}>
      <label
        htmlFor={id}
        className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-bold text-[#082B59]"
      >
        {Icon && (
          <Icon
            className="h-3.5 w-3.5 shrink-0 text-[#082B59]"
            strokeWidth={2.2}
            aria-hidden="true"
          />
        )}
        <span className="leading-tight">
          {label}
          {required && (
            <span className="ml-0.5 text-[#DC2626]" aria-hidden="true">
              *
            </span>
          )}
          {optionalTag && (
            <span className="ml-1 font-medium text-[#5A708D]">(Optional)</span>
          )}
        </span>
      </label>

      {children}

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
