import React, { useEffect, useState } from 'react'

type Room = {
  id: number
  name: string
  numberOfPersons: number
  createdAt: string
  updatedAt: string
}

const API_BASE = import.meta.env.VITE_API_BASE

function App() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newName, setNewName] = useState('')

  useEffect(() => {
    fetchRooms()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function fetchRooms() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(API_BASE)
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      const data = await res.json()
      setRooms(data)
    } catch (e: any) {
      setError(e.message || 'Failed to fetch rooms')
    } finally {
      setLoading(false)
    }
  }

  async function createRoom(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!newName.trim()) return
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim(), numberOfPersons: 0 }),
      })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      const created = await res.json()
      setRooms((r) => [created, ...r])
      setNewName('')
    } catch (e: any) {
      setError(e.message || 'Failed to create room')
    }
  }

  async function deleteRoom(id: number) {
    const previous = rooms
    setRooms((r) => r.filter((x) => x.id !== id))
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    } catch (e: any) {
      setError(e.message || 'Failed to delete room')
      setRooms(previous)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-blue-400">Room Person Counter</h1>
        </header>

        <form onSubmit={createRoom} className="flex gap-2 mb-4">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New room name (e.g. A105)"
            className="flex-1 px-3 py-2 rounded bg-gray-900 border border-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700" type="submit">
            Create
          </button>
          <button type="button" onClick={fetchRooms} className="px-4 py-2 bg-gray-800 rounded text-blue-300">
            Refresh
          </button>
        </form>

        {error && <div className="mb-4 text-red-400">Error: {error}</div>}

        {loading ? (
          <div className="text-center text-gray-400">Loading…</div>
        ) : (
          <div className="grid gap-4">
            {rooms.map((room) => (
              <div key={room.id} className="p-4 rounded border border-gray-800 bg-gray-900 flex items-center justify-between">
                <div>
                  <div className="flex items-baseline gap-3">
                    <div className="text-lg font-semibold text-blue-200">{room.name}</div>
                    <div className="text-xs text-gray-500">#{room.id}</div>
                  </div>
                  <div className="text-sm text-gray-400">Updated: {new Date(room.updatedAt).toLocaleString()}</div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-2xl font-bold text-blue-300 w-20 text-center">{room.numberOfPersons}</div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => deleteRoom(room.id)}
                      className="px-3 py-1 bg-red-600 rounded hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {rooms.length === 0 && <div className="text-gray-500">No rooms found. Click "Refresh" to try again.</div>}
          </div>
        )}

      </div>
    </div>
  )
}

export default App
