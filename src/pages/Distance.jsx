import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { ArrowLeft, MapPin, Heart } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Distance() {
    const { profile } = useAuth()
    const navigate = useNavigate()
    const [partner, setPartner] = useState(null)
    const [myLocation, setMyLocation] = useState(null)
    const [distance, setDistance] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (profile?.partner_id) {
            fetchPartner()
            updateMyLocation()
        }

        // Realtime subscription for partner's location updates
        const channel = supabase
            .channel('public:profiles')
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'profiles',
                filter: `id=eq.${profile.partner_id}`
            }, (payload) => {
                setPartner(payload.new)
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [profile])

    useEffect(() => {
        if (myLocation && partner?.latitude && partner?.longitude) {
            const d = calculateDistance(
                myLocation.latitude,
                myLocation.longitude,
                partner.latitude,
                partner.longitude
            )
            setDistance(d)
        }
    }, [myLocation, partner])

    const fetchPartner = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', profile.partner_id)
                .single()

            if (error) throw error
            setPartner(data)
        } catch (err) {
            console.error('Error fetching partner:', err)
        }
    }

    const updateMyLocation = () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser')
            setLoading(false)
            return
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords
                setMyLocation({ latitude, longitude })
                setLoading(false)

                // Update in DB
                await supabase
                    .from('profiles')
                    .update({
                        latitude,
                        longitude,
                        last_location_update: new Date().toISOString()
                    })
                    .eq('id', profile.id)
            },
            (err) => {
                setError('Unable to retrieve your location')
                setLoading(false)
                console.error(err)
            }
        )
    }

    // Haversine formula to calculate distance in km
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371 // Radius of the earth in km
        const dLat = deg2rad(lat2 - lat1)
        const dLon = deg2rad(lon2 - lon1)
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2)
            ;
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c; // Distance in km
        return Math.round(d);
    }

    const deg2rad = (deg) => {
        return deg * (Math.PI / 180)
    }

    return (
        <div className="min-h-screen bg-brand-light p-6">
            <div className="max-w-md mx-auto space-y-8">
                <header className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold text-gray-900">Distance</h1>
                </header>

                {loading ? (
                    <div className="text-center py-10 text-gray-400 animate-pulse">Locating...</div>
                ) : error ? (
                    <div className="p-4 bg-red-50 text-red-500 rounded-xl text-center">{error}</div>
                ) : (
                    <div className="space-y-12">
                        <div className="text-center space-y-2">
                            <h2 className="text-4xl font-bold text-brand-dark">
                                {distance !== null ? `${distance} km` : 'Calculating...'}
                            </h2>
                            <p className="text-gray-500">apart from each other</p>
                        </div>

                        <div className="relative h-40 flex items-center justify-between px-8">
                            {/* Connection Line */}
                            <div className="absolute left-12 right-12 top-1/2 h-1 bg-gray-200 -z-10">
                                <div
                                    className="h-full bg-brand-pink transition-all duration-1000"
                                    style={{ width: distance !== null ? '100%' : '0%' }}
                                />
                            </div>

                            {/* Me */}
                            <div className="flex flex-col items-center gap-2">
                                <div className="w-16 h-16 rounded-full bg-white border-4 border-brand-teal flex items-center justify-center shadow-lg z-10">
                                    <span className="font-bold text-brand-teal text-xl">Me</span>
                                </div>
                                <span className="text-xs font-medium text-gray-400">My Location</span>
                            </div>

                            {/* Heart in middle */}
                            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                                <div className="w-10 h-10 bg-brand-red rounded-full flex items-center justify-center shadow-lg animate-pulse-slow">
                                    <Heart className="w-5 h-5 text-white fill-current" />
                                </div>
                            </div>

                            {/* Partner */}
                            <div className="flex flex-col items-center gap-2">
                                <div className={`w-16 h-16 rounded-full bg-white border-4 ${partner?.latitude ? 'border-brand-pink' : 'border-gray-200'} flex items-center justify-center shadow-lg z-10`}>
                                    <span className={`font-bold text-xl ${partner?.latitude ? 'text-brand-pink' : 'text-gray-300'}`}>
                                        {partner?.full_name?.[0] || '?'}
                                    </span>
                                </div>
                                <span className="text-xs font-medium text-gray-400">
                                    {partner?.latitude ? 'Online' : 'Waiting...'}
                                </span>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
                            <MapPin className="w-8 h-8 text-brand-teal mx-auto mb-3" />
                            <p className="text-gray-600">
                                {distance === 0
                                    ? "You are together! ❤️"
                                    : "Distance means so little when someone means so much."}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
