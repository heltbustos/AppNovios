import { differenceInDays, differenceInMonths, differenceInYears, format } from 'date-fns'
import { Calendar, Clock } from 'lucide-react'

export function DateCard({ date, onDelete }) {
    const targetDate = new Date(date.date)
    const today = new Date()
    const isPast = targetDate < today

    const years = Math.abs(differenceInYears(today, targetDate))
    const months = Math.abs(differenceInMonths(today, targetDate)) % 12
    const days = Math.abs(differenceInDays(today, targetDate)) % 30 // Approx

    return (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col gap-3 relative overflow-hidden group">
            <div className={`absolute top-0 left-0 w-1 h-full ${isPast ? 'bg-brand-teal' : 'bg-brand-pink'}`} />

            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-gray-900 text-lg">{date.title}</h3>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(targetDate, 'MMMM do, yyyy')}
                    </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${isPast ? 'bg-brand-teal/10 text-brand-teal' : 'bg-brand-pink/10 text-brand-pink'
                    }`}>
                    {isPast ? 'Since' : 'Until'}
                </div>
            </div>

            <div className="flex items-center gap-4 mt-2">
                <div className="text-center">
                    <span className="block text-2xl font-bold text-gray-800">{years}</span>
                    <span className="text-xs text-gray-400 uppercase">Years</span>
                </div>
                <div className="text-gray-300">:</div>
                <div className="text-center">
                    <span className="block text-2xl font-bold text-gray-800">{months}</span>
                    <span className="text-xs text-gray-400 uppercase">Months</span>
                </div>
                <div className="text-gray-300">:</div>
                <div className="text-center">
                    <span className="block text-2xl font-bold text-gray-800">{days}</span>
                    <span className="text-xs text-gray-400 uppercase">Days</span>
                </div>
            </div>

            {date.description && (
                <p className="text-sm text-gray-600 mt-2 border-t border-gray-50 pt-2">
                    {date.description}
                </p>
            )}
        </div>
    )
}
