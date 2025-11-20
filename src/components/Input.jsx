import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function Input({ className, label, error, ...props }) {
    return (
        <div className="flex flex-col gap-1.5">
            {label && (
                <label className="text-sm font-medium text-gray-700 ml-1">
                    {label}
                </label>
            )}
            <input
                className={twMerge(
                    'px-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink/50 focus:border-brand-pink transition-all',
                    error && 'border-red-500 focus:ring-red-200 focus:border-red-500',
                    className
                )}
                {...props}
            />
            {error && (
                <span className="text-xs text-red-500 ml-1">{error}</span>
            )}
        </div>
    )
}
