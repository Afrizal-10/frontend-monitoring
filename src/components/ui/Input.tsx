interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  error?: string;
}

export default function Input({
  label,
  icon,
  rightIcon,
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <div
        className={`flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 transition focus-within:border-blue-500 focus-within:bg-white ${error ? "border-red-400" : ""}`}
      >
        {icon ? <span className="mr-3 text-slate-400">{icon}</span> : null}
        <input
          id={id}
          className={`w-full border-none bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 ${className}`.trim()}
          {...props}
        />
        {rightIcon ? <span className="ml-3">{rightIcon}</span> : null}
      </div>
      {error ? <p className="mt-2 text-sm text-red-500">{error}</p> : null}
    </div>
  );
}
