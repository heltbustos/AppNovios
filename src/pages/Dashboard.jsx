import { useAuth } from '../context/AuthContext'
import Pairing from './Pairing'
import { Button } from '../components/Button'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Palette, BookHeart } from 'lucide-react'

export default function Dashboard() {
    const { profile, signOut } = useAuth()

    if (!profile?.partner_id) {
        return <Pairing />
    }

    return (
        <div className="min-h-screen bg-brand-light p-6">
            <div className="max-w-4xl mx-auto space-y-6">
                <header className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Our Space</h1>
                        <p className="text-gray-500">Welcome back, {profile.full_name}</p>
                    </div>
                    <Button variant="secondary" onClick={signOut} className="px-4 py-2 text-sm">
                        Sign Out
                    </Button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Important Dates Feature */}
                    <Link to="/dates" className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-64 flex flex-col items-center justify-center gap-4 hover:shadow-md transition-all group cursor-pointer">
                        <div className="w-16 h-16 rounded-full bg-brand-pink/10 text-brand-pink flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Calendar className="w-8 h-8" />
                        </div>
                        <span className="font-semibold text-gray-900">Important Dates</span>
                    </Link>

                    {/* Distance Feature */}
                    <Link to="/distance" className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-64 flex flex-col items-center justify-center gap-4 hover:shadow-md transition-all group cursor-pointer">
                        <div className="w-16 h-16 rounded-full bg-brand-teal/10 text-brand-teal flex items-center justify-center group-hover:scale-110 transition-transform">
                            <MapPin className="w-8 h-8" />
                        </div>
                        <span className="font-semibold text-gray-900">Distance</span>
                    </Link>

                    {/* Drawing Feature */}
                    <Link to="/canvas" className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-64 flex flex-col items-center justify-center gap-4 hover:shadow-md transition-all group cursor-pointer">
                        <div className="w-16 h-16 rounded-full bg-brand-red/10 text-brand-red flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Palette className="w-8 h-8" />
                        </div>
                        <span className="font-semibold text-gray-900">Drawing Canvas</span>
                    </Link>

                    {/* Diary Feature */}
                    <Link to="/diary" className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-64 flex flex-col items-center justify-center gap-4 hover:shadow-md transition-all group cursor-pointer">
                        <div className="w-16 h-16 rounded-full bg-brand-dark/10 text-brand-dark flex items-center justify-center group-hover:scale-110 transition-transform">
                            <BookHeart className="w-8 h-8" />
                        </div>
                        <span className="font-semibold text-gray-900">Shared Diary</span>
                    </Link>
                </div>
            </div>
        </div>
    )
}
