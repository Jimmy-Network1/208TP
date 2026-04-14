import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Trash2, 
  Copy,
  RefreshCw,
  Check
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'

interface DelegatesTabProps {
  roomId: string
}

export default function DelegatesTab({ roomId }: DelegatesTabProps) {
  const [delegates, setDelegates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [inviteToken, setInviteToken] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchDelegates()
    fetchRoomInfo()
  }, [roomId])

  const fetchDelegates = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('room_members')
        .select('*')
        .eq('room_id', roomId)

      if (error) throw error
      setDelegates(data || [])
    } catch (error) {
      toast.error('Erreur lors du chargement des délégués')
    } finally {
      setLoading(false)
    }
  }

  const fetchRoomInfo = async () => {
    const { data } = await supabase.from('rooms').select('invite_token').eq('id', roomId).single()
    if (data) setInviteToken(data.invite_token)
  }

  const copyInviteLink = () => {
    const link = `${window.location.origin}/invite/${inviteToken}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    toast.success('Lien d\'invitation copié')
    setTimeout(() => setCopied(false), 2000)
  }

  const permissions = [
    { id: 'students_manage', label: 'Gérer les étudiants' },
    { id: 'grades_entry', label: 'Saisir les notes' },
    { id: 'grades_edit', label: 'Modifier les notes' },
    { id: 'stats_view', label: 'Consulter les stats' },
    { id: 'export_view', label: 'Exporter les données' },
  ]

  return (
    <div className="space-y-10">
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-white">Délégués actuels</h3>
            <p className="text-sm text-gray-400">Utilisateurs ayant accès à cette salle.</p>
          </div>
        </div>

        <div className="grid gap-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <RefreshCw className="w-6 h-6 animate-spin text-gray-600" />
            </div>
          ) : delegates.length === 0 ? (
            <div className="p-8 border border-dashed border-gray-800 rounded-2xl text-center">
              <p className="text-gray-500 text-sm">Aucun délégué pour le moment.</p>
            </div>
          ) : (
            delegates.map((delegate) => (
              <motion.div
                key={delegate.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 bg-[#1F2028]/40 border border-gray-800/50 p-4 rounded-2xl"
              >
                <Avatar className="h-10 w-10 border border-gray-700">
                  <AvatarFallback className="bg-indigo-900/50 text-indigo-300">
                    {delegate.user_id.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">Utilisateur {delegate.user_id.substring(0, 8)}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {permissions.map(p => (
                      delegate.permissions?.[p.id] && (
                        <Badge key={p.id} variant="secondary" className="bg-indigo-500/10 text-indigo-400 border-0 text-[9px] px-1.5 py-0">
                          {p.label}
                        </Badge>
                      )
                    ))}
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-gray-500 hover:text-red-400 hover:bg-red-500/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))
          )}
        </div>
      </section>

      <section className="space-y-6 text-white">
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            Inviter par lien
            <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-0 text-[10px]">Bêta</Badge>
          </h3>
          <p className="text-sm text-gray-400">Partagez ce lien pour donner un accès rapide.</p>
        </div>

        <Card className="bg-[#1F2028]/40 border-gray-800/50 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-6 space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 space-y-2">
                <Label className="text-xs text-gray-500 uppercase font-bold">Lien d'invitation</Label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-[#0F0F13] border border-gray-800 rounded-xl px-4 py-2 text-sm text-gray-400 truncate flex items-center">
                    {window.location.origin}/invite/{inviteToken}
                  </div>
                  <Button 
                    onClick={copyInviteLink}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-6"
                  >
                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copied ? 'Copié' : 'Copier'}
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <Label className="text-xs text-gray-500 uppercase font-bold">Permissions par défaut</Label>
                <div className="grid gap-3">
                  {permissions.map((p) => (
                    <div key={p.id} className="flex items-center space-x-3">
                      <Checkbox id={p.id} defaultChecked={p.id === 'stats_view'} className="border-gray-700 data-[state=checked]:bg-indigo-600" />
                      <Label htmlFor={p.id} className="text-sm text-gray-300 font-normal cursor-pointer">{p.label}</Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-xs text-gray-500 uppercase font-bold">Expiration</Label>
                <div className="flex flex-col gap-3">
                  {['7 jours', '30 jours', 'Permanent'].map((val) => (
                    <div key={val} className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded-full border border-gray-700 flex items-center justify-center ${val === '7 jours' ? 'border-indigo-500' : ''}`}>
                        {val === '7 jours' && <div className="w-2 h-2 bg-indigo-500 rounded-full" />}
                      </div>
                      <span className="text-sm text-gray-300">{val}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-4">
                  <Button variant="ghost" className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-0 h-auto flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5" />
                    Révoquer et régénérer le lien
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
