import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { Button } from '../components/Button'
import { Input } from '../components/Input'
import { ArrowLeft, Image as ImageIcon, Lock, Unlock, Send, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'

export default function Diary() {
    const { profile } = useAuth()
    const navigate = useNavigate()
    const fileInputRef = useRef(null)

    const [entries, setEntries] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    // New Entry State
    const [content, setContent] = useState('')
    const [image, setImage] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)
    const [isLocked, setIsLocked] = useState(false)
    const [password, setPassword] = useState('')

    useEffect(() => {
        fetchEntries()
    }, [profile])

    const fetchEntries = async () => {
        try {
            const { data, error } = await supabase
                .from('diary_entries')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setEntries(data)
        } catch (error) {
            console.error('Error fetching diary:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleImageSelect = (e) => {
        const file = e.target.files[0]
        if (file) {
            setImage(file)
            setImagePreview(URL.createObjectURL(file))
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!content && !image) return

        setSubmitting(true)
        try {
            let imageUrl = null

            if (image) {
                const fileExt = image.name.split('.').pop()
                const fileName = `${Math.random()}.${fileExt}`
                const filePath = `${profile.id}/${fileName}`

                const { error: uploadError } = await supabase.storage
                    .from('images')
                    .upload(filePath, image)

                if (uploadError) throw uploadError

                const { data } = supabase.storage.from('images').getPublicUrl(filePath)
                imageUrl = data.publicUrl
            }

            const { error } = await supabase.from('diary_entries').insert({
                profile_id: profile.id,
                content,
                image_url: imageUrl,
                is_locked: isLocked,
                password_hash: isLocked ? password : null // Storing plain text for demo simplicity, use bcrypt in real app
            })

            if (error) throw error

            // Reset form
            setContent('')
            setImage(null)
            setImagePreview(null)
            setIsLocked(false)
            setPassword('')
            fetchEntries()
        } catch (error) {
            console.error('Error saving entry:', error)
            alert('Failed to save entry')
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-brand-light p-6 pb-24">
            <div className="max-w-md mx-auto space-y-6">
                <header className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold text-gray-900">Shared Diary</h1>
                </header>

                {/* New Entry Form */}
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 space-y-4">
                    <textarea
                        placeholder="Write something about your day..."
                        className="w-full p-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-brand-pink/50 resize-none"
                        rows={3}
                        value={content}
                        onChange={e => setContent(e.target.value)}
                    />

                    {imagePreview && (
                        <div className="relative rounded-xl overflow-hidden">
                            <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                            <button
                                onClick={() => { setImage(null); setImagePreview(null) }}
                                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {isLocked && (
                        <Input
                            type="password"
                            placeholder="Set a password for this entry"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="text-sm"
                        />
                    )}

                    <div className="flex items-center justify-between pt-2">
                        <div className="flex gap-2">
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="p-2 text-gray-400 hover:text-brand-teal hover:bg-brand-teal/10 rounded-full transition-colors"
                            >
                                <ImageIcon className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setIsLocked(!isLocked)}
                                className={`p-2 rounded-full transition-colors ${isLocked ? 'text-brand-red bg-brand-red/10' : 'text-gray-400 hover:bg-gray-100'}`}
                            >
                                {isLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                            </button>
                        </div>
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageSelect}
                        />
                        <Button
                            onClick={handleSubmit}
                            disabled={submitting || (!content && !image)}
                            className="px-4 py-2 text-sm flex items-center gap-2"
                        >
                            <Send className="w-4 h-4" />
                            Post
                        </Button>
                    </div>
                </div>

                {/* Feed */}
                <div className="space-y-6">
                    {loading ? (
                        <div className="text-center py-10 text-gray-400">Loading memories...</div>
                    ) : entries.map(entry => (
                        <DiaryEntry key={entry.id} entry={entry} currentUserId={profile.id} />
                    ))}
                </div>
            </div>
        </div>
    )
}

function DiaryEntry({ entry, currentUserId }) {
    const [unlocked, setUnlocked] = useState(!entry.is_locked)
    const [passwordInput, setPasswordInput] = useState('')
    const [error, setError] = useState(false)

    const handleUnlock = () => {
        if (passwordInput === entry.password_hash) {
            setUnlocked(true)
            setError(false)
        } else {
            setError(true)
        }
    }

    if (!unlocked) {
        return (
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center space-y-4">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto text-gray-400">
                    <Lock className="w-6 h-6" />
                </div>
                <div>
                    <h3 className="font-bold text-gray-900">Locked Memory</h3>
                    <p className="text-sm text-gray-500">Enter password to view</p>
                </div>
                <div className="flex gap-2">
                    <input
                        type="password"
                        placeholder="Password"
                        className={`flex-1 px-4 py-2 rounded-xl border ${error ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50'} focus:outline-none`}
                        value={passwordInput}
                        onChange={e => setPasswordInput(e.target.value)}
                    />
                    <Button onClick={handleUnlock} className="px-4">Unlock</Button>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100">
            {entry.image_url && (
                <img src={entry.image_url} alt="Memory" className="w-full h-64 object-cover" />
            )}
            <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{format(new Date(entry.created_at), 'MMMM do, yyyy • h:mm a')}</span>
                    {entry.is_locked && <Lock className="w-3 h-3" />}
                </div>
                <p className="text-gray-800 whitespace-pre-wrap">{entry.content}</p>
            </div>
        </div>
    )
}
