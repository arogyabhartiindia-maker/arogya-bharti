import { cn } from '../utils/cn';

export function Button({
  children,
  variant = 'primary', // primary | secondary | outline | gold | ghost
  size = 'md',        // sm | md | lg
  className = '',
  disabled = false,
  loading = false,
  icon: Icon = null,
  onClick,
  type = 'button',
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-bold rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary: 'bg-[#159a87] text-white hover:bg-[#087865] hover:shadow-md hover:-translate-y-0.5',
    secondary: 'bg-[#123b5d] text-white hover:bg-[#176b87] hover:shadow-md hover:-translate-y-0.5',
    outline: 'bg-white text-[#123b5d] border border-[#dce8ec] hover:bg-[#eef7f8] hover:border-[#159a87]',
    gold: 'bg-[#f2b84b] text-[#183247] hover:bg-[#e6a935] hover:shadow-md hover:-translate-y-0.5 font-extrabold',
    ghost: 'bg-transparent text-[#183247] hover:bg-slate-100',
    purpleOutline: 'bg-purple-500/15 text-purple-700 border-2 border-purple-600 hover:bg-purple-600 hover:text-white hover:border-purple-600 hover:shadow-md hover:-translate-y-0.5',
    tealOutline: 'bg-[#159a87]/15 text-[#087865] border-2 border-[#159a87] hover:bg-[#159a87] hover:text-white hover:border-[#159a87] hover:shadow-md hover:-translate-y-0.5',
    dangerOutline: 'bg-rose-500/15 text-rose-700 border-2 border-rose-600 hover:bg-rose-600 hover:text-white hover:border-rose-600 hover:shadow-md hover:-translate-y-0.5',
  };

  const sizes = {
    xs: 'text-xs px-2.5 py-1 gap-1.5',
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}
