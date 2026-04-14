import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  History, 
  User, 
  FileText, 
  Settings, 
  Trash2, 
  Lock,
  PlusCircle,
  Pencil
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'

interface AuditLog {
  id: string
  action_type: string
  entity_type: string
  old_value: any
  new_value: any
  created_at: string
  user_id: string
}

interface HistoryTabProps {
  roomId: string
}

export default function HistoryTab({ roomId }: HistoryTabProps) {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLogs()
  }, [roomId])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setLogs(data || [])
    } catch (error) {
      toast.error('Erreur lors du chargement de l\'historique')
    } finally {
      setLoading(false)
    }
  }

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'create': return <PlusCircle className="w-4 h-4 text-emerald-400" />
      case 'update': return <Pencil className="w-4 h-4 text-amber-400" />
      case 'delete': return <Trash2 className="w-4 h-4 text-red-400" />
      case 'lock': return <Lock className="w-4 h-4 text-indigo-400" />
      default: return <FileText className="w-4 h-4 text-gray-400" />
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h3 className="text-xl font-bold text-white">Historique d'activité</h3>
        <p className="text-sm text-gray-400">Suivez toutes les modifications apportées à cette salle.</p>
      </div>

      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-800" />
        
        <div className="space-y-8 relative">
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : logs.length === 0 ? (
            <div className="ml-12 py-10 text-center border border-dashed border-gray-800 rounded-2xl">
              <p className="text-gray-500 text-sm">Aucune activité enregistrée.</p>
            </div>
          ) : (
            logs.map((log, index) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="ml-12 relative"
              >
                <div className="absolute -left-[44px] top-1 w-6 h-6 rounded-full bg-[#0F0F13] border border-gray-800 flex items-center justify-center z-10 shadow-sm">
                  {getActionIcon(log.action_type)}
                </div>
                
                <div className="bg-[#1F2028]/40 border border-gray-800/50 rounded-2xl p-4 space-y-3 backdrop-blur-sm group hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">{log.entity_type}</span>
                      <span className="text-gray-600">•</span>
                      <span className="text-[10px] text-gray-500 font-medium">{new Date(log.created_at).toLocaleString()}</span>
                    </div>
                    <Badge variant="outline" className="bg-white/5 border-0 text-[9px] text-gray-400">
                      ID: {log.user_id?.substring(0, 6)}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-gray-300 leading-relaxed">
                    Action <span className="text-white font-medium">{log.action_type}</span> effectuée sur 
                    <span className="text-white font-medium ml-1">{log.entity_type}</span>.
                  </p>

                  {log.old_value && log.new_value && (
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-2">
                        <p className="text-[9px] text-red-400 uppercase font-bold mb-1">Ancien</p>
                        <p className="text-xs text-red-300/70 font-mono truncate">{JSON.stringify(log.old_value)}</p>
                      </div>
                      <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-2">
                        <p className="text-[9px] text-emerald-400 uppercase font-bold mb-1">Nouveau</p>
                        <p className="text-xs text-emerald-300 font-mono truncate">{JSON.stringify(log.new_value)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
