import { useState, useEffect, useMemo } from 'react'
import { 
  Search, 
  Settings2, 
  Download, 
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { 
  calcWeightedAverage, 
  calcFinalGrade, 
  applyRounding 
} from '@/lib/calculations'
import BonusMalusModal from './BonusMalusModal'

interface GradesTabProps {
  roomId: string
  isLocked: boolean
}

export default function GradesTab({ roomId, isLocked }: GradesTabProps) {
  const [students, setStudents] = useState<any[]>([])
  const [ccComponents, setCcComponents] = useState<any[]>([])
  const [tpComponents, setTpComponents] = useState<any[]>([])
  const [grades, setGrades] = useState<Record<string, any>>({})
  const [bonuses, setBonuses] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Modal state
  const [selectedStudent, setSelectedStudent] = useState<any>(null)

  useEffect(() => {
    fetchData()
  }, [roomId])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [studentsRes, ccRes, tpRes, gradesRes, bonusRes] = await Promise.all([
        supabase.from('students').select('*').eq('room_id', roomId).order('last_name', { ascending: true }),
        supabase.from('cc_components').select('*').eq('room_id', roomId).order('order_index', { ascending: true }),
        supabase.from('tp_components').select('*').eq('room_id', roomId).order('order_index', { ascending: true }),
        supabase.from('grades').select('*').in('component_type', ['cc', 'tp', 'sn', 'sr']),
        supabase.from('bonuses_maluses').select('student_id, value').eq('room_id', roomId)
      ])

      if (studentsRes.error) throw studentsRes.error
      
      setStudents(studentsRes.data || [])
      setCcComponents(ccRes.data || [])
      setTpComponents(tpRes.data || [])
      
      const gradesMap: any = {}
      gradesRes.data?.forEach((g: any) => {
        if (!gradesMap[g.student_id]) gradesMap[g.student_id] = {}
        gradesMap[g.student_id][g.component_id || g.component_type] = g
      })
      setGrades(gradesMap)

      const bonusMap: any = {}
      bonusRes.data?.forEach((b: any) => {
        bonusMap[b.student_id] = (bonusMap[b.student_id] || 0) + Number(b.value)
      })
      setBonuses(bonusMap)
    } catch (error) {
      toast.error('Erreur lors du chargement des notes')
    } finally {
      setLoading(false)
    }
  }

  const handleGradeUpdate = async (studentId: string, componentId: string, type: string, score: string) => {
    if (isLocked) {
      toast.error('Cette salle est verrouillée')
      return
    }

    const numScore = score === '' ? null : parseFloat(score)
    if (numScore !== null && (numScore < 0 || numScore > 40)) {
      toast.error('Note hors plage')
      return
    }

    try {
      const { error } = await supabase
        .from('grades')
        .upsert({
          student_id: studentId,
          component_id: componentId,
          component_type: type,
          score: numScore,
          updated_at: new Date().toISOString()
        }, { onConflict: 'student_id, component_id' })

      if (error) throw error

      setGrades(prev => ({
        ...prev,
        [studentId]: {
          ...(prev[studentId] || {}),
          [componentId]: { score: numScore }
        }
      }))
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde')
    }
  }

  const calculateResults = (studentId: string) => {
    const studentGrades = grades[studentId] || {}
    const bonusValue = bonuses[studentId] || 0
    
    const ccNotes = ccComponents.map(comp => ({
      score: studentGrades[comp.id]?.score ?? null,
      weight: comp.weight_percentage,
      attendance: studentGrades[comp.id]?.attendance || 'present'
    }))
    
    const tpNotes = tpComponents.map(comp => ({
      score: studentGrades[comp.id]?.score ?? null,
      weight: comp.weight_percentage,
      attendance: studentGrades[comp.id]?.attendance || 'present'
    }))

    const ccBrut = calcWeightedAverage(ccNotes as any) || 0
    const tpBrut = calcWeightedAverage(tpNotes as any) || 0
    
    let ccTotal = (ccBrut * 1.5) + bonusValue
    const isCapped = ccTotal > 30
    ccTotal = Math.min(ccTotal, 30)

    const tpTotal = Math.min(tpBrut * 2, 40)
    const sn = studentGrades['sn']?.score || 0
    
    const finalGrade = calcFinalGrade(ccTotal, tpTotal, sn)
    const isAdmitted = finalGrade >= 50

    return { ccTotal, tpTotal, finalGrade, isAdmitted, bonusValue, isCapped }
  }

  const filteredStudents = useMemo(() => {
    return students.filter(s => 
      `${s.first_name} ${s.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.student_id.toLowerCase().includes(searchQuery.toLowerCase())
    )
  }, [students, searchQuery])

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-500 transition-colors" />
          <Input
            placeholder="Filtrer les étudiants..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[#1F2028]/50 border-gray-800/50 pl-10 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-gray-800 bg-[#1F2028]/50 text-white gap-2 rounded-xl">
            <Download className="w-4 h-4" />
            Exporter
          </Button>
          <Button variant="ghost" className="text-gray-400 hover:text-white gap-2">
            <Settings2 className="w-4 h-4" />
            Filtres
          </Button>
        </div>
      </div>

      <div className="bg-[#1F2028]/20 border border-gray-800/50 rounded-2xl overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto max-h-[70vh] relative custom-scrollbar">
          <Table className="border-collapse">
            <TableHeader className="bg-[#0F0F13] sticky top-0 z-20 shadow-sm">
              <TableRow className="hover:bg-transparent border-gray-800/50">
                <TableHead className="sticky left-0 bg-[#0F0F13] z-30 min-w-[200px] text-gray-400 font-medium">Étudiant</TableHead>
                <TableHead className="sticky left-[200px] bg-[#0F0F13] z-30 min-w-[120px] text-gray-400 font-medium">Matricule</TableHead>
                
                {ccComponents.map(comp => (
                  <TableHead key={comp.id} className="min-w-[100px] text-center border-l border-gray-800/30 text-indigo-400">
                    <div className="text-[10px] uppercase font-bold opacity-50 mb-1">CC</div>
                    {comp.name}
                  </TableHead>
                ))}
                <TableHead className="min-w-[120px] text-center bg-indigo-500/5 border-l border-indigo-500/20 text-indigo-400 font-bold">
                  CC Total /30
                </TableHead>

                {tpComponents.map(comp => (
                  <TableHead key={comp.id} className="min-w-[100px] text-center border-l border-gray-800/30 text-violet-400">
                    <div className="text-[10px] uppercase font-bold opacity-50 mb-1">TP</div>
                    {comp.name}
                  </TableHead>
                ))}
                <TableHead className="min-w-[100px] text-center bg-violet-500/5 border-l border-violet-500/20 text-violet-400 font-bold">
                  TP Total /40
                </TableHead>

                <TableHead className="min-w-[100px] text-center border-l border-gray-800/30 text-emerald-400 font-bold">
                  SN /40
                </TableHead>
                <TableHead className="min-w-[120px] text-center border-l border-gray-800/30 bg-gradient-to-r from-indigo-500/10 to-violet-500/10 text-white font-bold">
                  Note /100
                </TableHead>
                <TableHead className="min-w-[100px] text-center border-l border-gray-800/30 text-gray-400 font-medium">Résultat</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student) => {
                const results = calculateResults(student.id)
                return (
                  <TableRow key={student.id} className="group border-gray-800/30 hover:bg-white/[0.02] transition-colors">
                    <TableCell className="sticky left-0 bg-[#0F0F13]/90 backdrop-blur-sm z-10 group-hover:bg-white/[0.05] font-medium text-white">
                      {student.last_name.toUpperCase()} {student.first_name}
                    </TableCell>
                    <TableCell className="sticky left-[200px] bg-[#0F0F13]/90 backdrop-blur-sm z-10 group-hover:bg-white/[0.05] text-gray-500 font-mono text-sm">
                      {student.student_id}
                    </TableCell>

                    {ccComponents.map(comp => (
                      <TableCell key={comp.id} className="p-0 border-l border-gray-800/30 text-center relative group/cell">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="20"
                          disabled={isLocked}
                          defaultValue={grades[student.id]?.[comp.id]?.score ?? ''}
                          onBlur={(e) => handleGradeUpdate(student.id, comp.id, 'cc', e.target.value)}
                          className="w-full h-12 bg-transparent text-center focus:bg-indigo-500/10 focus:outline-none transition-all text-gray-300"
                          placeholder="—"
                        />
                      </TableCell>
                    ))}
                    
                    <TableCell 
                      className="text-center bg-indigo-500/5 border-l border-indigo-500/20 cursor-pointer hover:bg-indigo-500/10 transition-colors relative"
                      onClick={() => setSelectedStudent(student)}
                    >
                      <div className="flex flex-col items-center justify-center">
                        <span className="font-bold text-indigo-400">
                          {applyRounding(results.ccTotal, 'tenth')}
                        </span>
                        {results.bonusValue !== 0 && (
                          <span className={`text-[9px] font-medium px-1 rounded ${results.bonusValue > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {results.bonusValue > 0 ? '+' : ''}{results.bonusValue}
                          </span>
                        )}
                        {results.isCapped && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger render={<div className="absolute top-1 right-1 w-1.5 h-1.5 bg-amber-500 rounded-full" />} />
                              <TooltipContent className="bg-[#1F2028] border-gray-800 text-white text-xs">
                                Note plafonnée à 30
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </TableCell>

                    {tpComponents.map(comp => (
                      <TableCell key={comp.id} className="p-0 border-l border-gray-800/30 text-center relative">
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="20"
                          disabled={isLocked}
                          defaultValue={grades[student.id]?.[comp.id]?.score ?? ''}
                          onBlur={(e) => handleGradeUpdate(student.id, comp.id, 'tp', e.target.value)}
                          className="w-full h-12 bg-transparent text-center focus:bg-violet-500/10 focus:outline-none transition-all text-gray-300"
                          placeholder="—"
                        />
                      </TableCell>
                    ))}
                    <TableCell className="text-center font-bold text-violet-400 bg-violet-500/5 border-l border-violet-500/20">
                      {applyRounding(results.tpTotal, 'tenth')}
                    </TableCell>

                    <TableCell className="p-0 border-l border-gray-800/30 text-center">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="40"
                        disabled={isLocked}
                        defaultValue={grades[student.id]?.['sn']?.score ?? ''}
                        onBlur={(e) => handleGradeUpdate(student.id, 'sn', 'sn', e.target.value)}
                        className="w-full h-12 bg-transparent text-center text-emerald-400 focus:bg-emerald-500/10 focus:outline-none transition-all"
                        placeholder="—"
                      />
                    </TableCell>

                    <TableCell className="text-center font-bold text-white border-l border-gray-800/30 bg-white/5">
                      {applyRounding(results.finalGrade, 'tenth')}
                    </TableCell>
                    <TableCell className="text-center border-l border-gray-800/30">
                      <Badge className={`px-2 py-0.5 rounded-full text-[10px] ${
                        results.isAdmitted 
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20' 
                          : 'bg-red-500/20 text-red-400 border-red-500/20'
                      }`}>
                        {results.isAdmitted ? 'Admis' : 'Ajourné'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {selectedStudent && (
        <BonusMalusModal
          studentId={selectedStudent.id}
          roomId={roomId}
          studentName={`${selectedStudent.first_name} ${selectedStudent.last_name}`}
          isOpen={!!selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onUpdate={fetchData}
        />
      )}
    </div>
  )
}
