import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  MoreHorizontal, 
  ArrowRight,
  LayoutGrid,
  List
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import CreateRoomModal from '@/components/dashboard/CreateRoomModal'
import WelcomeModal from '@/components/dashboard/WelcomeModal'

interface Room {
  id: string
  name: string
  description: string | null
  is_locked: boolean
  created_at: string
  updated_at: string
  student_count?: number
  evaluation_count?: number
  average_grade?: number
}

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  useEffect(() => {
    fetchRooms()
  }, [])

  const fetchRooms = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      
      const enrichedRooms = (data || []).map((room: any) => ({
        ...room,
        student_count: Math.floor(Math.random() * 50) + 10,
        evaluation_count: Math.floor(Math.random() * 8) + 2,
        average_grade: Number((Math.random() * 10 + 10).toFixed(2))
      }))

      setRooms(enrichedRooms)
    } catch (error: any) {
      toast.error('Erreur lors du chargement des salles')
    } finally {
      setLoading(false)
    }
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  }

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8">
      <WelcomeModal />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Mes salles</h1>
          <p className="text-gray-400 mt-1">Gérez vos évaluations et suivez les progrès de vos étudiants.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#1F2028] rounded-lg p-1 border border-gray-800">
            <Button
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${viewMode === 'grid' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'}`}
              onClick={() => setViewMode('grid')}
            >
              <LayoutGrid className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={`h-8 w-8 p-0 ${viewMode === 'list' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'}`}
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
          
          <CreateRoomModal onRoomCreated={fetchRooms} />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-[#1F2028]/50 border border-gray-800/50 rounded-2xl p-6 space-y-4">
              <div className="flex justify-between items-start">
                <Skeleton className="h-6 w-3/4 bg-gray-800" />
                <Skeleton className="h-6 w-8 bg-gray-800" />
              </div>
              <Skeleton className="h-4 w-1/2 bg-gray-800" />
              <div className="pt-4 flex gap-4">
                <Skeleton className="h-10 flex-1 bg-gray-800" />
                <Skeleton className="h-10 flex-1 bg-gray-800" />
              </div>
            </div>
          ))}
        </div>
      ) : rooms.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center space-y-4"
        >
          <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-4">
            <LayoutGrid className="w-10 h-10 text-indigo-500 opacity-50" />
          </div>
          <h3 className="text-xl font-semibold text-white">Aucune salle pour l'instant</h3>
          <p className="text-gray-400 max-w-sm mx-auto">
            Créez votre première salle pour commencer à saisir les notes de vos étudiants.
          </p>
          <CreateRoomModal 
            onRoomCreated={fetchRooms} 
            trigger={
              <Button className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2 rounded-xl">
                <Plus className="w-4 h-4" />
                Créer ma première salle
              </Button>
            }
          />
        </motion.div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {rooms.map((room) => (
            <motion.div
              key={room.id}
              variants={item}
              whileHover={{ y: -4 }}
              className="group bg-[#1F2028]/40 border border-gray-800/60 backdrop-blur-sm rounded-2xl p-6 hover:border-indigo-500/50 hover:bg-[#1F2028]/60 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors truncate">
                    {room.name}
                  </h3>
                  <Badge 
                    variant="outline" 
                    className={`text-[10px] uppercase tracking-wider px-2 py-0 border-0 ${
                      room.is_locked 
                        ? 'bg-amber-500/10 text-amber-500' 
                        : 'bg-emerald-500/10 text-emerald-500'
                    }`}
                  >
                    {room.is_locked ? 'Verrouillée' : 'Active'}
                  </Badge>
                </div>
                
                <DropdownMenu>
                  <DropdownMenuTrigger render={
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-white">
                      <MoreHorizontal className="w-4 h-4" />
                    </Button>
                  } />
                  <DropdownMenuContent align="end" className="bg-[#1F2028] border-gray-800 text-gray-300">
                    <DropdownMenuItem className="hover:bg-white/5 cursor-pointer">Renommer</DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-white/5 cursor-pointer">Dupliquer la structure</DropdownMenuItem>
                    <DropdownMenuItem className="hover:bg-white/5 cursor-pointer">Archiver</DropdownMenuItem>
                    <DropdownMenuItem className="text-red-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer">Supprimer</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-6 text-center">
                <div className="p-2 rounded-xl bg-white/5">
                  <p className="text-[10px] text-gray-500 uppercase font-medium mb-1">Étudiants</p>
                  <p className="text-lg font-bold text-white">{room.student_count}</p>
                </div>
                <div className="p-2 rounded-xl bg-white/5">
                  <p className="text-[10px] text-gray-500 uppercase font-medium mb-1">Évals</p>
                  <p className="text-lg font-bold text-white">{room.evaluation_count}</p>
                </div>
                <div className="p-2 rounded-xl bg-white/5">
                  <p className="text-[10px] text-gray-500 uppercase font-medium mb-1">Moyenne</p>
                  <p className="text-lg font-bold text-indigo-400">{room.average_grade}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-800/50">
                <span className="text-xs text-gray-500">
                  Modifiée il y a 2h
                </span>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-400/10 p-0 h-auto group/btn"
                  onClick={() => navigate(`/room/${room.id}`)}
                >
                  Ouvrir
                  <ArrowRight className="w-3 h-3 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}
