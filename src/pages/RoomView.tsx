import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { 
  Lock, 
  Unlock, 
  Download, 
  Users, 
  FileText, 
  BarChart3, 
  History, 
  Settings as SettingsIcon,
  UserPlus
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import StudentsTab from '@/components/room/StudentsTab'
import AssessmentsConfig from '@/components/room/AssessmentsConfig'
import GradesTab from '@/components/room/GradesTab'
import StatsTab from '@/components/room/StatsTab'
import DelegatesTab from '@/components/room/DelegatesTab'
import HistoryTab from '@/components/room/HistoryTab'
import { exportToExcel, exportToCSV } from '@/lib/export'
import { calcWeightedAverage, calcFinalGrade } from '@/lib/calculations'
import { motion } from 'framer-motion'

export default function RoomView() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [room, setRoom] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)

  useEffect(() => {
    if (id) fetchRoom()
  }, [id])

  const fetchRoom = async () => {
    try {
      const { data, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setRoom(data)
    } catch (error: any) {
      toast.error('Erreur lors du chargement de la salle')
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const prepareExportData = async () => {
    const [studentsRes, ccRes, tpRes, gradesRes, bonusRes] = await Promise.all([
      supabase.from('students').select('*').eq('room_id', id),
      supabase.from('cc_components').select('*').eq('room_id', id),
      supabase.from('tp_components').select('*').eq('room_id', id),
      supabase.from('grades').select('*').in('component_type', ['cc', 'tp', 'sn']),
      supabase.from('bonuses_maluses').select('*').eq('room_id', id)
    ])

    const students = studentsRes.data || []
    const ccComponents = ccRes.data || []
    const tpComponents = tpRes.data || []
    const grades = gradesRes.data || []
    const bonuses = bonusRes.data || []

    return students.map(student => {
      const studentGrades = grades.filter((g: any) => g.student_id === student.id)
      const studentBonuses = bonuses.filter((b: any) => b.student_id === student.id)
      const bonusValue = studentBonuses.reduce((sum: number, b: any) => sum + Number(b.value), 0)

      const ccNotes = ccComponents.map((comp: any) => ({
        score: studentGrades.find((g: any) => g.component_id === comp.id)?.score ?? null,
        weight: comp.weight_percentage,
        attendance: studentGrades.find((g: any) => g.component_id === comp.id)?.attendance || 'present'
      }))
      
      const tpNotes = tpComponents.map((comp: any) => ({
        score: studentGrades.find((g: any) => g.component_id === comp.id)?.score ?? null,
        weight: comp.weight_percentage,
        attendance: studentGrades.find((g: any) => g.component_id === comp.id)?.attendance || 'present'
      }))

      const ccBrut = calcWeightedAverage(ccNotes as any) || 0
      const tpBrut = calcWeightedAverage(tpNotes as any) || 0
      const ccTotal = Math.min((ccBrut * 1.5) + bonusValue, 30)
      const tpTotal = Math.min(tpBrut * 2, 40)
      const sn = studentGrades.find((g: any) => g.component_type === 'sn')?.score || 0
      
      const finalGrade = calcFinalGrade(ccTotal, tpTotal, sn)
      return { 
        ...student, 
        ccTotal, 
        tpTotal, 
        sn, 
        finalGrade 
      }
    })
  }

  const handleExport = async (type: 'excel' | 'csv') => {
    setIsExporting(true)
    try {
      const data = await prepareExportData()
      if (type === 'excel') {
        await exportToExcel(room?.name || 'Salle', data)
      } else {
        await exportToCSV(room?.name || 'Salle', data)
      }
      toast.success('Export réussi')
    } catch (error) {
      toast.error('Erreur lors de l\'export')
    } finally {
      setIsExporting(false)
    }
  }

  const toggleLock = async () => {
    if (!room) return
    try {
      const { error } = await supabase
        .from('rooms')
        .update({ is_locked: !room.is_locked })
        .eq('id', id)

      if (error) throw error
      setRoom({ ...room, is_locked: !room.is_locked })
      toast.success(room.is_locked ? 'Salle déverrouillée' : 'Salle verrouillée')
    } catch (error) {
      toast.error('Erreur lors du changement de statut')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-64px)]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-[#0F0F13]">
      <div className="p-6 lg:p-8 space-y-6 border-b border-gray-800/50">
        <Breadcrumb>
          <BreadcrumbList className="text-gray-400">
            <BreadcrumbItem>
              <BreadcrumbLink render={<Link to="/dashboard">Dashboard</Link>} />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-white font-medium">{room?.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-white tracking-tight">{room?.name}</h1>
              <Badge 
                variant="outline" 
                className={`text-[10px] uppercase tracking-wider ${
                  room?.is_locked 
                    ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' 
                    : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                }`}
              >
                {room?.is_locked ? 'Verrouillée' : 'Active'}
              </Badge>
            </div>
            <p className="text-gray-400 text-sm">{room?.description || 'Aucune description'}</p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              onClick={toggleLock}
              className={`border-gray-800 bg-[#1F2028]/50 hover:bg-[#1F2028] text-white gap-2 rounded-xl transition-all ${
                room?.is_locked ? 'hover:text-emerald-400' : 'hover:text-amber-400'
              }`}
            >
              {room?.is_locked ? (
                <>
                  <Unlock className="w-4 h-4" />
                  Déverrouiller
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Verrouiller
                </>
              )}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger render={
                <Button disabled={isExporting} className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2 rounded-xl min-w-[120px]">
                  <Download className="w-4 h-4" />
                  {isExporting ? 'Export...' : 'Exporter'}
                </Button>
              } />
              <DropdownMenuContent align="end" className="bg-[#1F2028] border-gray-800 text-gray-300">
                <DropdownMenuItem onClick={() => handleExport('csv')} className="hover:bg-white/5 cursor-pointer">CSV basique</DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport('excel')} className="hover:bg-white/5 cursor-pointer">Excel complet</DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-white/5 cursor-pointer text-indigo-400 font-medium">PDF PV de délibération</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <Tabs defaultValue="students" className="flex-1 flex flex-col">
        <div className="px-6 lg:px-8 border-b border-gray-800/50 bg-[#0F0F13] sticky top-0 z-10 overflow-x-auto no-scrollbar">
          <TabsList className="bg-transparent h-12 p-0 flex justify-start gap-8">
            {[
              { id: 'students', label: 'Étudiants', icon: Users },
              { id: 'grades', label: 'Notes', icon: FileText },
              { id: 'stats', label: 'Statistiques', icon: BarChart3 },
              { id: 'delegates', label: 'Délégués', icon: UserPlus },
              { id: 'history', label: 'Historique', icon: History },
              { id: 'settings', label: 'Paramètres', icon: SettingsIcon },
            ].map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="relative bg-transparent h-full px-1 border-0 rounded-none text-gray-400 data-[state=active]:text-indigo-400 transition-all font-medium flex items-center gap-2 group"
              >
                <tab.icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                {tab.label}
                <motion.div
                  layoutId="active-tab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 opacity-0 group-data-[state=active]:opacity-100"
                />
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6 lg:p-8 max-w-7xl mx-auto">
            <TabsContent value="students" className="m-0 focus-visible:ring-0">
              <StudentsTab roomId={id!} />
            </TabsContent>
            <TabsContent value="grades" className="m-0 focus-visible:ring-0">
              <GradesTab roomId={id!} isLocked={room?.is_locked} />
            </TabsContent>
            <TabsContent value="stats" className="m-0 focus-visible:ring-0">
              <StatsTab roomId={id!} />
            </TabsContent>
            <TabsContent value="delegates" className="m-0 focus-visible:ring-0">
              <DelegatesTab roomId={id!} />
            </TabsContent>
            <TabsContent value="history" className="m-0 focus-visible:ring-0">
              <HistoryTab roomId={id!} />
            </TabsContent>
            <TabsContent value="settings" className="m-0 focus-visible:ring-0">
              <div className="bg-[#1F2028]/20 border border-gray-800/50 rounded-2xl p-8 backdrop-blur-sm">
                <AssessmentsConfig roomId={id!} />
              </div>
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </div>
  )
}
