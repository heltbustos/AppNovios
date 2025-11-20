import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function Button({ className, variant = 'primary', ...props }) {
    const variants = {
        primary: 'bg-gradient-to-r from-brand-red to-brand-pink text-white shadow-lg hover:shadow-xl hover:scale-[1.02]',
        secondary: 'bg-white text-brand-dark border border-gray-200 hover:bg-gray-50',
        outline: 'border-2 border-brand-red text-brand-red hover:bg-brand-red/5'
    }

    return (
        <button
            className={twMerge(
                'px-6 py-3 rounded-xl font-semibold transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed',
                variants[variant],
                className
            )}
            {...props}
        />
    )
}
