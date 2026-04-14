import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  LayoutGrid, 
  Users, 
  FileText,
  X
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export default function WelcomeModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(1)

  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('evaltrack_onboarding_seen')
    if (!hasSeenOnboarding) {
      setOpen(true)
    }
  }, [])

  const finish = () => {
    localStorage.setItem('evaltrack_onboarding_seen', 'true')
    setOpen(false)
  }

  const steps = [
    {
      title: "Bienvenue sur EvalTrack",
      desc: "L'outil nouvelle génération pour la gestion de vos notes académiques.",
      icon: Sparkles,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10"
    },
    {
      title: "Créez vos salles",
      desc: "Organisez vos cours par salles. Définissez vos coefficients et règles de calcul.",
      icon: LayoutGrid,
      color: "text-violet-400",
      bg: "bg-violet-500/10"
    },
    {
      title: "Gérez vos étudiants",
      desc: "Importez vos listes, saisissez les notes et visualisez les statistiques en temps réel.",
      icon: Users,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10"
    }
  ]

  const CurrentIcon = steps[step - 1].icon

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[400px] bg-[#1F2028] border-gray-800 text-white p-0 overflow-hidden">
        <div className="relative p-8 space-y-8 flex flex-col items-center text-center">
          <button 
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: -10 }}
              className="space-y-6"
            >
              <div className={`w-20 h-20 rounded-3xl ${steps[step-1].bg} ${steps[step-1].color} flex items-center justify-center mx-auto shadow-lg`}>
                <CurrentIcon className="w-10 h-10" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-bold">{steps[step-1].title}</h3>
                <p className="text-gray-400 leading-relaxed">
                  {steps[step-1].desc}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-300 ${step === i + 1 ? 'w-8 bg-indigo-500' : 'w-1.5 bg-gray-800'}`}
              />
            ))}
          </div>

          <div className="w-full flex gap-3">
            {step > 1 ? (
              <Button 
                variant="ghost" 
                onClick={() => setStep(step - 1)}
                className="flex-1 text-gray-400 hover:text-white"
              >
                Retour
              </Button>
            ) : (
              <Button 
                variant="ghost" 
                onClick={() => setOpen(false)}
                className="flex-1 text-gray-500"
              >
                Passer
              </Button>
            )}
            
            {step < steps.length ? (
              <Button 
                onClick={() => setStep(step + 1)}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl"
              >
                Suivant
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button 
                onClick={finish}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl shadow-lg shadow-indigo-500/20"
              >
                C'est parti !
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
