import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Loader2, Plus } from 'lucide-react'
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
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const roomSchema = z.object({
  name: z.string().min(3, 'Le nom doit faire au moins 3 caractères'),
  description: z.string().max(200, 'Description trop longue').optional(),
})

type RoomFormValues = z.infer<typeof roomSchema>

interface CreateRoomModalProps {
  onRoomCreated: () => void
  trigger?: React.ReactNode
}

export default function CreateRoomModal({ onRoomCreated, trigger }: CreateRoomModalProps) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
  })

  const onSubmit = async (data: RoomFormValues) => {
    if (!user) return

    setLoading(true)
    try {
      const { error } = await supabase.from('rooms').insert({
        name: data.name,
        description: data.description,
        owner_id: user.id,
      })

      if (error) throw error

      toast.success('Salle créée avec succès')
      setOpen(false)
      reset()
      onRoomCreated()
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de la création de la salle')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          trigger || (
            <Button className="bg-indigo-600 hover:bg-indigo-500 text-white gap-2 rounded-xl">
              <Plus className="w-4 h-4" />
              Nouvelle salle
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-[425px] bg-[#1F2028] border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Nouvelle salle</DialogTitle>
          <DialogDescription className="text-gray-400">
            Créez un nouvel espace pour gérer les notes de vos étudiants.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-gray-300">Nom de la salle</Label>
            <Input
              id="name"
              placeholder="ex: Licence 3 - Génie Logiciel"
              {...register('name')}
              className={`bg-[#0F0F13] border-gray-800 text-white focus:ring-indigo-500 ${errors.name ? 'border-red-500' : ''}`}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-gray-300">Description (optionnel)</Label>
            <Textarea
              id="description"
              placeholder="Brève description de la salle..."
              {...register('description')}
              className={`bg-[#0F0F13] border-gray-800 text-white focus:ring-indigo-500 min-h-[100px] ${errors.description ? 'border-red-500' : ''}`}
            />
            {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
          </div>
          <DialogFooter>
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
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Créer la salle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
