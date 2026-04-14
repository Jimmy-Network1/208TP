import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Upload, 
  Trash2, 
  Pencil,
  Users
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import AddStudentModal from './AddStudentModal'

interface Student {
  id: string
  first_name: string
  last_name: string
  student_id: string
  created_at: string
}

interface StudentsTabProps {
  roomId: string
}

export default function StudentsTab({ roomId }: StudentsTabProps) {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchStudents()
  }, [roomId])

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('room_id', roomId)
        .order('last_name', { ascending: true })

      if (error) throw error
      setStudents(data || [])
    } catch (error) {
      toast.error('Erreur lors du chargement des étudiants')
    } finally {
      setLoading(false)
    }
  }

  const deleteStudent = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet étudiant ?')) return
    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id)

      if (error) throw error
      setStudents(students.filter(s => s.id !== id))
      toast.success('Étudiant supprimé')
    } catch (error) {
      toast.error('Erreur lors de la suppression')
    }
  }

  const filteredStudents = students.filter(s => 
    `${s.first_name} ${s.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.student_id.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-indigo-500 transition-colors" />
          <Input
            placeholder="Rechercher par nom ou matricule..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[#1F2028]/50 border-gray-800/50 pl-10 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            className="border-gray-800 bg-[#1F2028]/50 hover:bg-[#1F2028] text-white gap-2 rounded-xl"
            onClick={() => {/* Import Modal */}}
          >
            <Upload className="w-4 h-4" />
            Importer CSV
          </Button>
          <AddStudentModal roomId={roomId} onStudentAdded={fetchStudents} />
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-[#1F2028]/20 border border-gray-800/50 rounded-2xl overflow-hidden backdrop-blur-sm">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="hover:bg-transparent border-gray-800/50">
              <TableHead className="w-[80px] text-gray-400 font-medium">#</TableHead>
              <TableHead className="text-gray-400 font-medium">Nom complet</TableHead>
              <TableHead className="text-gray-400 font-medium">Matricule</TableHead>
              <TableHead className="text-gray-400 font-medium">Date d'ajout</TableHead>
              <TableHead className="text-right text-gray-400 font-medium">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <AnimatePresence mode="popLayout">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i} className="border-gray-800/30">
                    <TableCell><div className="h-4 w-4 bg-gray-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-48 bg-gray-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-24 bg-gray-800 rounded animate-pulse" /></TableCell>
                    <TableCell><div className="h-4 w-32 bg-gray-800 rounded animate-pulse" /></TableCell>
                    <TableCell className="text-right"><div className="h-8 w-8 ml-auto bg-gray-800 rounded animate-pulse" /></TableCell>
                  </TableRow>
                ))
              ) : filteredStudents.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="h-60 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                        <Users className="w-6 h-6 text-gray-500" />
                      </div>
                      <p className="text-gray-400">Aucun étudiant trouvé</p>
                      <Button variant="link" className="text-indigo-400 p-0 h-auto" onClick={() => setSearchQuery('')}>
                        Effacer la recherche
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((student, index) => (
                  <motion.tr
                    key={student.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="group border-gray-800/30 hover:bg-white/[0.02] transition-colors"
                  >
                    <TableCell className="text-gray-500 font-mono text-xs">{index + 1}</TableCell>
                    <TableCell className="font-medium text-white">
                      {student.last_name.toUpperCase()} {student.first_name}
                    </TableCell>
                    <TableCell className="text-gray-400 font-mono text-sm">{student.student_id}</TableCell>
                    <TableCell className="text-gray-500 text-xs">
                      {new Date(student.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/5">
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          onClick={() => deleteStudent(student.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
