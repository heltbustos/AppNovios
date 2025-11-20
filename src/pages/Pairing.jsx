import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { supabase } from '../lib/supabase'
import { Copy, HeartHandshake } from 'lucide-react'

export default function Pairing() {
    const { profile } = useAuth()
    const [code, setCode] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleCopy = () => {
        navigator.clipboard.writeText(profile?.space_code)
        // Could add a toast here
    }

    const handleLink = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const { error } = await supabase.rpc('link_partner', { partner_code: code })
            if (error) throw error
            window.location.reload() // Reload to refresh profile and redirect to dashboard
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-brand-light">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 space-y-8">
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-brand-teal/10 text-brand-teal mb-4">
                        <HeartHandshake className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Connect with Partner</h1>
                    <p className="text-gray-500 mt-2">Share your code or enter theirs to link your spaces.</p>
                </div>

                <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 text-center space-y-2">
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">Your Secret Code</p>
                        <div className="flex items-center justify-center gap-3">
                            <span className="text-3xl font-mono font-bold text-brand-dark tracking-widest">
                                {profile?.space_code}
                            </span>
                            <button
                                onClick={handleCopy}
                                className="p-2 text-gray-400 hover:text-brand-teal transition-colors"
                            >
                                <Copy className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white text-gray-500">OR</span>
                        </div>
                    </div>

                    <form onSubmit={handleLink} className="space-y-4">
                        <Input
                            label="Enter Partner's Code"
                            placeholder="e.g. A1B2C3"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="text-center text-lg tracking-widest uppercase"
                        />

                        {error && (
                            <div className="text-sm text-red-500 text-center">{error}</div>
                        )}

                        <Button type="submit" className="w-full" disabled={loading || !code}>
                            {loading ? 'Connecting...' : 'Link Partners'}
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    )
}
