import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Trash2, 
  Loader2,
  TrendingUp,
  TrendingDown,
  Calendar
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

interface BonusMalus {
  id: string
  value: number
  reason: string
  created_at: string
}

interface BonusMalusModalProps {
  studentId: string
  roomId: string
  studentName: string
  isOpen: boolean
  onClose: () => void
  onUpdate: () => void
}

export default function BonusMalusModal({ 
  studentId, 
  roomId, 
  studentName, 
  isOpen, 
  onClose,
  onUpdate
}: BonusMalusModalProps) {
  const { user } = useAuth()
  const [history, setHistory] = useState<BonusMalus[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  
  const [value, setValue] = useState('')
  const [reason, setReason] = useState('')

  useEffect(() => {
    if (isOpen) fetchHistory()
  }, [isOpen, studentId])

  const fetchHistory = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('bonuses_maluses')
        .select('*')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setHistory(data || [])
    } catch (error) {
      toast.error('Erreur lors du chargement de l\'historique')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!value || !reason) return

    setSubmitting(true)
    try {
      const { error } = await supabase.from('bonuses_maluses').insert({
        student_id: studentId,
        room_id: roomId,
        value: parseFloat(value),
        reason,
        created_by: user?.id
      })

      if (error) throw error

      toast.success('Bonus/Malus ajouté')
      setValue('')
      setReason('')
      fetchHistory()
      onUpdate()
    } catch (error) {
      toast.error('Erreur lors de l\'ajout')
    } finally {
      setSubmitting(false)
    }
  }

  const deleteEntry = async (id: string) => {
    try {
      const { error } = await supabase
        .from('bonuses_maluses')
        .delete()
        .eq('id', id)

      if (error) throw error
      
      toast.success('Entrée supprimée')
      fetchHistory()
      onUpdate()
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const totalBonus = history.reduce((sum, item) => sum + item.value, 0)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-[#1F2028] border-gray-800 text-white max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-2xl font-bold">Bonus & Malus</DialogTitle>
          <DialogDescription className="text-gray-400">
            Gestion des points supplémentaires ou retraits pour <span className="text-indigo-400 font-medium">{studentName}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 text-white">
          <form onSubmit={handleSubmit} className="space-y-4 bg-[#0F0F13] p-4 rounded-2xl border border-gray-800/50">
            <h4 className="text-sm font-semibold text-gray-300">Ajouter une entrée</h4>
            <div className="grid grid-cols-4 gap-4">
              <div className="col-span-1 space-y-2">
                <Label className="text-xs text-gray-500">Valeur</Label>
                <Input
                  type="number"
                  step="0.5"
                  placeholder="+2"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="bg-[#1F2028] border-gray-800 text-white"
                />
              </div>
              <div className="col-span-3 space-y-2">
                <Label className="text-xs text-gray-500">Motif</Label>
                <Input
                  placeholder="Participation, retard, etc."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="bg-[#1F2028] border-gray-800 text-white"
                />
              </div>
            </div>
            <Button 
              type="submit" 
              disabled={submitting || !value || !reason}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Ajouter au dossier'}
            </Button>
          </form>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-300">Historique</h4>
              <Badge variant="outline" className={`border-0 ${totalBonus >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                Total : {totalBonus > 0 ? '+' : ''}{totalBonus} pts
              </Badge>
            </div>

            <div className="space-y-3">
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-gray-600" />
                </div>
              ) : history.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-gray-800 rounded-2xl">
                  <p className="text-gray-500 text-sm">Aucun historique enregistré.</p>
                </div>
              ) : (
                history.map((item) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-start gap-4 p-3 bg-white/5 rounded-xl group relative"
                  >
                    <div className={`mt-1 p-1.5 rounded-lg ${item.value >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                      {item.value >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`font-bold ${item.value >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {item.value > 0 ? '+' : ''}{item.value} pts
                        </span>
                        <span className="text-[10px] text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-300 mt-0.5 line-clamp-2">{item.reason}</p>
                    </div>
                    <button 
                      onClick={() => deleteEntry(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-500 hover:text-red-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="p-6 bg-[#0F0F13]/50 border-t border-gray-800">
          <Button variant="ghost" onClick={onClose} className="text-gray-400 hover:text-white">
            Fermer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
