import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { DateCard } from '../components/DateCard'
import { Plus, X, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Dates() {
    const { profile } = useAuth()
    const navigate = useNavigate()
    const [dates, setDates] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)

    // Form state
    const [title, setTitle] = useState('')
    const [date, setDate] = useState('')
    const [description, setDescription] = useState('')
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        fetchDates()
    }, [profile])

    const fetchDates = async () => {
        try {
            const { data, error } = await supabase
                .from('dates')
                .select('*')
                .order('date', { ascending: true })

            if (error) throw error
            setDates(data)
        } catch (error) {
            console.error('Error fetching dates:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)

        try {
            const { error } = await supabase.from('dates').insert({
                profile_id: profile.id,
                title,
                date,
                description,
                type: 'other' // Default for now
            })

            if (error) throw error

            setShowModal(false)
            setTitle('')
            setDate('')
            setDescription('')
            fetchDates()
        } catch (error) {
            console.error('Error creating date:', error)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-brand-light p-6 pb-24">
            <div className="max-w-md mx-auto space-y-6">
                <header className="flex items-center justify-between">
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold text-gray-900">Important Dates</h1>
                    <button
                        onClick={() => setShowModal(true)}
                        className="p-2 -mr-2 text-brand-pink hover:bg-brand-pink/10 rounded-full transition-colors"
                    >
                        <Plus className="w-6 h-6" />
                    </button>
                </header>

                <div className="space-y-4">
                    {loading ? (
                        <div className="text-center py-10 text-gray-400">Loading dates...</div>
                    ) : dates.length === 0 ? (
                        <div className="text-center py-10 bg-white rounded-3xl border border-dashed border-gray-200">
                            <p className="text-gray-500">No dates added yet.</p>
                            <Button
                                variant="secondary"
                                className="mt-4"
                                onClick={() => setShowModal(true)}
                            >
                                Add First Date
                            </Button>
                        </div>
                    ) : (
                        dates.map(d => (
                            <DateCard key={d.id} date={d} />
                        ))
                    )}
                </div>
            </div>

            {/* Add Date Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-6 animate-in slide-in-from-bottom-10 fade-in duration-300">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold">Add New Date</h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 text-gray-400 hover:bg-gray-100 rounded-full"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input
                                label="Title"
                                placeholder="First Kiss, Anniversary..."
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                required
                            />
                            <Input
                                label="Date"
                                type="date"
                                value={date}
                                onChange={e => setDate(e.target.value)}
                                required
                            />
                            <Input
                                label="Description (Optional)"
                                placeholder="A little note about this day..."
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                            />

                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? 'Saving...' : 'Save Date'}
                            </Button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
