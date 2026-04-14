import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  Cell,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts'
import { 
  Users, 
  Target,
  AlertTriangle,
  CheckCircle2,
  BarChart as BarChartIcon
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  calcWeightedAverage, 
  calcFinalGrade, 
  applyRounding 
} from '@/lib/calculations'

interface StatsTabProps {
  roomId: string
}

export default function StatsTab({ roomId }: StatsTabProps) {
  const [data, setData] = useState<any[] | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [roomId])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const [studentsRes, ccRes, tpRes, gradesRes, bonusRes] = await Promise.all([
        supabase.from('students').select('*').eq('room_id', roomId),
        supabase.from('cc_components').select('*').eq('room_id', roomId),
        supabase.from('tp_components').select('*').eq('room_id', roomId),
        supabase.from('grades').select('*').in('component_type', ['cc', 'tp', 'sn']),
        supabase.from('bonuses_maluses').select('*').eq('room_id', roomId)
      ])

      const students = studentsRes.data || []
      const ccComponents = ccRes.data || []
      const tpComponents = tpRes.data || []
      const grades = gradesRes.data || []
      const bonuses = bonusRes.data || []

      const studentResults = students.map(student => {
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
          finalGrade, 
          ccTotal, 
          tpTotal, 
          sn,
          isAdmitted: finalGrade >= 50 
        }
      })

      setData(studentResults)
    } catch (error) {
      toast.error('Erreur lors du calcul des statistiques')
    } finally {
      setLoading(false)
    }
  }

  const stats = useMemo(() => {
    if (!data || data.length === 0) return null

    const finalGrades = data.map((s: any) => s.finalGrade)
    const average = finalGrades.reduce((a: number, b: number) => a + b, 0) / data.length
    const successCount = data.filter((s: any) => s.isAdmitted).length
    const successRate = (successCount / data.length) * 100
    const atRiskCount = data.filter((s: any) => s.finalGrade < 50 && s.finalGrade >= 40).length

    const distribution = [
      { range: '0-9', count: 0, color: '#ef4444' },
      { range: '10-14', count: 0, color: '#f59e0b' },
      { range: '15-17', count: 0, color: '#6366f1' },
      { range: '18-20', count: 0, color: '#10b981' }
    ].map(d => {
      const min = parseInt(d.range.split('-')[0]) * 5
      const max = parseInt(d.range.split('-')[1]) * 5
      return {
        ...d,
        count: data.filter((s: any) => s.finalGrade >= min && s.finalGrade <= max).length
      }
    })

    const radarData = [
      { subject: 'CC', A: data.reduce((a: any, b: any) => a + b.ccTotal, 0) / data.length / 0.3, fullMark: 100 },
      { subject: 'TP', A: data.reduce((a: any, b: any) => a + b.tpTotal, 0) / data.length / 0.4, fullMark: 100 },
      { subject: 'Examen (SN)', A: data.reduce((a: any, b: any) => a + b.sn, 0) / data.length / 0.4, fullMark: 100 },
    ]

    return { average, successRate, atRiskCount, distribution, radarData }
  }, [data])

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!data || data.length === 0) return (
    <div className="py-20 text-center space-y-4">
      <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto">
        <BarChartIcon className="w-8 h-8 text-gray-600" />
      </div>
      <p className="text-gray-400">Ajoutez des étudiants et des notes pour voir les statistiques.</p>
    </div>
  )

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Moyenne générale', value: `${applyRounding(stats?.average || 0, 'tenth')}/100`, icon: Target, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'Taux de réussite', value: `${Math.round(stats?.successRate || 0)}%`, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Étudiants à risque', value: stats?.atRiskCount, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          { label: 'Total étudiants', value: data.length, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="bg-[#1F2028]/40 border-gray-800/50 backdrop-blur-sm overflow-hidden group hover:border-gray-700 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                  <Badge variant="ghost" className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Temps réel</Badge>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-400">{stat.label}</p>
                  <h3 className="text-2xl font-bold text-white mt-1">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-[#1F2028]/40 border-gray-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white">Distribution des notes</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                <XAxis 
                  dataKey="range" 
                  stroke="#9ca3af" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#9ca3af" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1F2028', border: '1px solid #374151', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {stats?.distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} opacity={0.8} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-[#1F2028]/40 border-gray-800/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-white">Équilibre des composantes</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={stats?.radarData}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="subject" stroke="#9ca3af" fontSize={10} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#374151" tick={false} />
                <Radar
                  name="Moyenne"
                  dataKey="A"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
