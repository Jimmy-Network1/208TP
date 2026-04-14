import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const studentSchema = z.object({
  firstName: z.string().min(2, 'Prénom trop court'),
  lastName: z.string().min(2, 'Nom trop court'),
  studentId: z.string().min(3, 'Matricule trop court'),
})

type StudentFormValues = z.infer<typeof studentSchema>

interface AddStudentModalProps {
  roomId: string
  onStudentAdded: () => void
}

export default function AddStudentModal({ roomId, onStudentAdded }: AddStudentModalProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
  })

  const onSubmit = async (data: StudentFormValues) => {
    setLoading(true)
    try {
      const { data: existing } = await supabase
        .from('students')
        .select('id')
        .eq('room_id', roomId)
        .eq('student_id', data.studentId)
        .maybeSingle()

      if (existing) {
        throw new Error('Un étudiant avec ce matricule existe déjà dans cette salle')
      }

      const { error } = await supabase.from('students').insert({
        room_id: roomId,
        first_name: data.firstName,
        last_name: data.lastName,
        student_id: data.studentId,
      })

      if (error) throw error

      toast.success('Étudiant ajouté avec succès')
      setOpen(false)
      reset()
      onStudentAdded()
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de l'ajout de l'étudiant")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2 rounded-xl">
            <UserPlus className="w-4 h-4" />
            Ajouter un étudiant
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[425px] bg-[#1F2028] border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Ajouter un étudiant</DialogTitle>
          <DialogDescription className="text-gray-400">
            Saisissez les informations de l'étudiant à ajouter à cette salle.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-gray-300">Prénom</Label>
              <Input
                id="firstName"
                placeholder="Jean"
                {...register('firstName')}
                className={`bg-[#0F0F13] border-gray-800 text-white focus:ring-indigo-500 ${errors.firstName ? 'border-red-500' : ''}`}
              />
              {errors.firstName && <p className="text-xs text-red-500">{errors.firstName.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-gray-300">Nom</Label>
              <Input
                id="lastName"
                placeholder="Dupont"
                {...register('lastName')}
                className={`bg-[#0F0F13] border-gray-800 text-white focus:ring-indigo-500 ${errors.lastName ? 'border-red-500' : ''}`}
              />
              {errors.lastName && <p className="text-xs text-red-500">{errors.lastName.message}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="studentId" className="text-gray-300">Matricule</Label>
            <Input
              id="studentId"
              placeholder="21U2405"
              {...register('studentId')}
              className={`bg-[#0F0F13] border-gray-800 text-white focus:ring-indigo-500 ${errors.studentId ? 'border-red-500' : ''}`}
            />
            {errors.studentId && <p className="text-xs text-red-500">{errors.studentId.message}</p>}
          </div>
          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="text-gray-400 hover:text-white hover:bg-white/5"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 text-white min-w-[100px]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Ajouter'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
