import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Plus, 
  Trash2, 
  GripVertical,
  AlertCircle,
  CheckCircle2,
  Info
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

interface AssessmentComponent {
  id: string
  name: string
  weight_percentage: number
  order_index: number
}

interface AssessmentsConfigProps {
  roomId: string
}

export default function AssessmentsConfig({ roomId }: AssessmentsConfigProps) {
  const [ccComponents, setCcComponents] = useState<AssessmentComponent[]>([])
  const [tpComponents, setTpComponents] = useState<AssessmentComponent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchComponents()
  }, [roomId])

  const fetchComponents = async () => {
    setLoading(true)
    try {
      const { data: ccData } = await supabase
        .from('cc_components')
        .select('*')
        .eq('room_id', roomId)
        .order('order_index', { ascending: true })

      const { data: tpData } = await supabase
        .from('tp_components')
        .select('*')
        .eq('room_id', roomId)
        .order('order_index', { ascending: true })

      setCcComponents(ccData || [])
      setTpComponents(tpData || [])
    } catch (error) {
      toast.error('Erreur lors du chargement des évaluations')
    } finally {
      setLoading(false)
    }
  }

  const addComponent = async (type: 'cc' | 'tp') => {
    const list = type === 'cc' ? ccComponents : tpComponents
    const newComponent = {
      room_id: roomId,
      name: `${type.toUpperCase()}${list.length + 1}`,
      weight_percentage: 0,
      order_index: list.length,
    }

    try {
      const { data, error } = await supabase
        .from(type === 'cc' ? 'cc_components' : 'tp_components')
        .insert(newComponent)
        .select()
        .single()

      if (error) throw error
      
      if (type === 'cc') setCcComponents([...ccComponents, data])
      else setTpComponents([...tpComponents, data])
      
      toast.success('Composant ajouté')
    } catch (error) {
      toast.error("Erreur lors de l'ajout")
    }
  }

  const updateComponent = async (id: string, type: 'cc' | 'tp', field: string, value: any) => {
    try {
      const { error } = await supabase
        .from(type === 'cc' ? 'cc_components' : 'tp_components')
        .update({ [field]: value })
        .eq('id', id)

      if (error) throw error
      
      if (type === 'cc') {
        setCcComponents(ccComponents.map(c => c.id === id ? { ...c, [field]: value } : c))
      } else {
        setTpComponents(tpComponents.map(c => c.id === id ? { ...c, [field]: value } : c))
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour')
    }
  }

  const deleteComponent = async (id: string, type: 'cc' | 'tp') => {
    try {
      const { error } = await supabase
        .from(type === 'cc' ? 'cc_components' : 'tp_components')
        .delete()
        .eq('id', id)

      if (error) throw error
      
      if (type === 'cc') setCcComponents(ccComponents.filter(c => c.id !== id))
      else setTpComponents(tpComponents.filter(c => c.id !== id))
      
      toast.success('Composant supprimé')
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const ccTotal = ccComponents.reduce((sum, c) => sum + Number(c.weight_percentage), 0)
  const tpTotal = tpComponents.reduce((sum, c) => sum + Number(c.weight_percentage), 0)

  return (
    <div className="space-y-12">
      {/* CC Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Contrôles Continus (CC)
              <Badge 
                variant="outline" 
                className={`ml-2 border-0 ${
                  ccTotal === 100 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                }`}
              >
                {ccTotal}% / 100%
              </Badge>
            </h3>
            <p className="text-sm text-gray-400">Définissez les différents CC et leurs poids respectifs.</p>
          </div>
          <Button 
            onClick={() => addComponent('cc')}
            className="bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 gap-2"
          >
            <Plus className="w-4 h-4" />
            Ajouter un CC
          </Button>
        </div>

        <div className="space-y-3">
          {ccComponents.length === 0 ? (
            <div className="p-8 border border-dashed border-gray-800 rounded-2xl text-center">
              <p className="text-gray-500 text-sm">Aucun composant CC défini.</p>
            </div>
          ) : (
            ccComponents.map((comp) => (
              <motion.div
                key={comp.id}
                layout
                className="flex items-center gap-4 bg-[#1F2028]/40 border border-gray-800/50 p-4 rounded-xl group"
              >
                <div className="text-gray-600 group-hover:text-gray-400 transition-colors">
                  <GripVertical className="w-5 h-5 cursor-grab" />
                </div>
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase text-gray-500 font-bold">Nom</Label>
                    <Input
                      value={comp.name}
                      onChange={(e) => updateComponent(comp.id, 'cc', 'name', e.target.value)}
                      className="bg-[#0F0F13] border-gray-800 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase text-gray-500 font-bold">Poids (%)</Label>
                    <Input
                      type="number"
                      value={comp.weight_percentage}
                      onChange={(e) => updateComponent(comp.id, 'cc', 'weight_percentage', e.target.value)}
                      className="bg-[#0F0F13] border-gray-800 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => deleteComponent(comp.id, 'cc')}
                  className="mt-5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))
          )}
        </div>
      </section>

      <Separator className="bg-gray-800/50" />

      {/* TP Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Travaux Pratiques (TP)
              <Badge 
                variant="outline" 
                className={`ml-2 border-0 ${
                  tpTotal === 100 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                }`}
              >
                {tpTotal}% / 100%
              </Badge>
            </h3>
            <p className="text-sm text-gray-400">Définissez les évaluations de TP et leurs poids respectifs.</p>
          </div>
          <Button 
            onClick={() => addComponent('tp')}
            className="bg-violet-600/10 hover:bg-violet-600/20 text-violet-400 border border-violet-500/30 gap-2"
          >
            <Plus className="w-4 h-4" />
            Ajouter un TP
          </Button>
        </div>

        <div className="space-y-3">
          {tpComponents.length === 0 ? (
            <div className="p-8 border border-dashed border-gray-800 rounded-2xl text-center">
              <p className="text-gray-500 text-sm">Aucun composant TP défini.</p>
            </div>
          ) : (
            tpComponents.map((comp) => (
              <motion.div
                key={comp.id}
                layout
                className="flex items-center gap-4 bg-[#1F2028]/40 border border-gray-800/50 p-4 rounded-xl group"
              >
                <div className="text-gray-600 group-hover:text-gray-400 transition-colors">
                  <GripVertical className="w-5 h-5 cursor-grab" />
                </div>
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase text-gray-500 font-bold">Nom</Label>
                    <Input
                      value={comp.name}
                      onChange={(e) => updateComponent(comp.id, 'tp', 'name', e.target.value)}
                      className="bg-[#0F0F13] border-gray-800 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[10px] uppercase text-gray-500 font-bold">Poids (%)</Label>
                    <Input
                      type="number"
                      value={comp.weight_percentage}
                      onChange={(e) => updateComponent(comp.id, 'tp', 'weight_percentage', e.target.value)}
                      className="bg-[#0F0F13] border-gray-800 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => deleteComponent(comp.id, 'tp')}
                  className="mt-5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* Info Box */}
      <div className={`p-4 rounded-xl border flex gap-3 ${
        (ccTotal === 100 && tpTotal === 100) 
          ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
          : 'bg-amber-500/5 border-amber-500/20 text-amber-400'
      }`}>
        {(ccTotal === 100 && tpTotal === 100) ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
        <div className="space-y-1">
          <p className="text-sm font-medium">Validation de la structure</p>
          <p className="text-xs opacity-80 leading-relaxed">
            Pour que le calcul des notes finales soit possible, la somme des poids des CC et des TP doit être égale à 100% pour chaque catégorie. 
            Actuellement : CC ({ccTotal}%) · TP ({tpTotal}%)
          </p>
        </div>
      </div>
    </div>
  )
}
