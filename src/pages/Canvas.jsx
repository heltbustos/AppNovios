import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { ArrowLeft, Save, Trash2, Palette } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/Button'

export default function Canvas() {
    const { profile } = useAuth()
    const navigate = useNavigate()
    const canvasRef = useRef(null)
    const [isDrawing, setIsDrawing] = useState(false)
    const [color, setColor] = useState('#FF6B6B')
    const [lineWidth, setLineWidth] = useState(5)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')

        // Set canvas size
        const resizeCanvas = () => {
            const parent = canvas.parentElement
            canvas.width = parent.clientWidth
            canvas.height = parent.clientHeight
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
        }

        resizeCanvas()
        window.addEventListener('resize', resizeCanvas)

        // Realtime subscription
        const channel = supabase.channel(`drawing:${profile.partner_id}`)

        channel
            .on('broadcast', { event: 'draw' }, ({ payload }) => {
                drawOnCanvas(payload, false)
            })
            .on('broadcast', { event: 'clear' }, () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height)
            })
            .subscribe()

        return () => {
            window.removeEventListener('resize', resizeCanvas)
            supabase.removeChannel(channel)
        }
    }, [profile])

    const drawOnCanvas = ({ x, y, prevX, prevY, color, width }, emit = true) => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')

        ctx.beginPath()
        ctx.moveTo(prevX, prevY)
        ctx.lineTo(x, y)
        ctx.strokeStyle = color
        ctx.lineWidth = width
        ctx.stroke()
        ctx.closePath()

        if (emit) {
            supabase.channel(`drawing:${profile.id}`).send({
                type: 'broadcast',
                event: 'draw',
                payload: { x, y, prevX, prevY, color, width }
            })
        }
    }

    const startDrawing = (e) => {
        const { offsetX, offsetY } = getCoordinates(e)
        setIsDrawing(true)
        canvasRef.current.lastX = offsetX
        canvasRef.current.lastY = offsetY
    }

    const draw = (e) => {
        if (!isDrawing) return
        const { offsetX, offsetY } = getCoordinates(e)

        drawOnCanvas({
            x: offsetX,
            y: offsetY,
            prevX: canvasRef.current.lastX,
            prevY: canvasRef.current.lastY,
            color,
            width: lineWidth
        })

        canvasRef.current.lastX = offsetX
        canvasRef.current.lastY = offsetY
    }

    const stopDrawing = () => {
        setIsDrawing(false)
    }

    const getCoordinates = (e) => {
        if (e.touches) {
            const rect = canvasRef.current.getBoundingClientRect()
            return {
                offsetX: e.touches[0].clientX - rect.left,
                offsetY: e.touches[0].clientY - rect.top
            }
        }
        return {
            offsetX: e.nativeEvent.offsetX,
            offsetY: e.nativeEvent.offsetY
        }
    }

    const clearCanvas = () => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        supabase.channel(`drawing:${profile.id}`).send({
            type: 'broadcast',
            event: 'clear'
        })
    }

    const saveDrawing = async () => {
        setSaving(true)
        const canvas = canvasRef.current
        const dataUrl = canvas.toDataURL('image/png')

        try {
            const { error } = await supabase.from('drawings').insert({
                profile_id: profile.id,
                image_url: dataUrl // Storing base64 directly for simplicity for now, ideally upload to storage
            })

            if (error) throw error
            alert('Drawing saved!')
        } catch (error) {
            console.error('Error saving drawing:', error)
            alert('Failed to save drawing')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="min-h-screen bg-brand-light flex flex-col">
            <div className="p-4 bg-white shadow-sm flex items-center justify-between z-10">
                <button
                    onClick={() => navigate('/')}
                    className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>

                <div className="flex items-center gap-2">
                    <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-8 h-8 rounded-full overflow-hidden border-0 cursor-pointer"
                    />
                    <input
                        type="range"
                        min="1"
                        max="20"
                        value={lineWidth}
                        onChange={(e) => setLineWidth(e.target.value)}
                        className="w-24"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={clearCanvas}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <Trash2 className="w-6 h-6" />
                    </button>
                    <Button
                        onClick={saveDrawing}
                        disabled={saving}
                        className="px-4 py-2 text-sm flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" />
                        {saving ? 'Saving...' : 'Save'}
                    </Button>
                </div>
            </div>

            <div className="flex-1 relative bg-white touch-none">
                <canvas
                    ref={canvasRef}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseOut={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="absolute inset-0 w-full h-full cursor-crosshair"
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm pointer-events-none">
                    Draw together in real-time
                </div>
            </div>
        </div>
    )
}
