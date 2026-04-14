import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { 
  CheckCircle2, 
  BarChart3, 
  ShieldCheck, 
  Zap, 
  Download, 
  ArrowRight,
  ChevronRight,
  Globe
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function LandingPage() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <div className="min-h-screen bg-[#0F0F13] text-white selection:bg-indigo-500/30">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#0F0F13]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-bold text-xl">E</span>
            </div>
            <span className="font-bold text-xl tracking-tight">EvalTrack</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Fonctionnalités</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">Comment ça marche</a>
            <a href="#pricing" className="hover:text-white transition-colors">Tarifs</a>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" className="text-gray-300 hover:text-white hover:bg-white/5 font-medium">
                Connexion
              </Button>
            </Link>
            <Link to="/register">
              <Button className="bg-white text-black hover:bg-gray-200 rounded-full px-6 font-semibold shadow-xl shadow-white/5">
                Essayer gratuitement
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        {/* Animated Background Mesh */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-widest mb-8"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            V2.0 est disponible
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1]"
          >
            Gérez les notes de vos étudiants. <br />
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">Sans effort.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            EvalTrack centralise vos évaluations, calcule automatiquement les notes finales 
            et produit des statistiques exploitables en temps réel pour vos classes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/register">
              <Button className="h-14 px-8 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-2xl text-lg shadow-2xl shadow-indigo-500/20 group">
                Commencer gratuitement
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button variant="outline" className="h-14 px-8 border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl text-lg backdrop-blur-sm">
              Voir la démo
            </Button>
          </motion.div>

          {/* App Preview Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5, type: 'spring' }}
            className="mt-24 relative max-w-5xl mx-auto group"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-indigo-500/20 to-transparent blur-3xl opacity-50 group-hover:opacity-100 transition-opacity" />
            <div className="relative bg-[#1F2028] border border-white/10 rounded-2xl p-2 shadow-2xl overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop" 
                alt="App Interface" 
                className="w-full h-auto rounded-xl opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F0F13] via-transparent to-transparent" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight">Pensé pour les enseignants</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">Une suite d'outils puissants pour automatiser votre gestion académique sans courbe d'apprentissage.</p>
          </div>

          <motion.div 
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              { 
                icon: Zap, 
                title: "Calcul automatique", 
                desc: "CC, TP et SN calculés en temps réel avec coefficients configurables et gestion des absences.",
                color: "text-indigo-400",
                bg: "bg-indigo-500/10"
              },
              { 
                icon: ShieldCheck, 
                title: "Traçabilité totale", 
                desc: "Historique complet de chaque modification avec auteur et horodatage pour une transparence absolue.",
                color: "text-violet-400",
                bg: "bg-violet-500/10"
              },
              { 
                icon: Download, 
                title: "Export instantané", 
                desc: "Générez vos PV de délibération, fichiers CSV et Excel en un clic, prêts pour l'administration.",
                color: "text-emerald-400",
                bg: "bg-emerald-500/10"
              },
            ].map((feature, i) => (
              <motion.div key={i} variants={item} className="p-8 rounded-3xl bg-[#1F2028]/40 border border-white/5 backdrop-blur-sm group hover:border-white/10 hover:bg-[#1F2028]/60 transition-all">
                <div className={`w-12 h-12 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-2 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                <span className="text-black font-bold">E</span>
              </div>
              <span className="font-bold text-xl tracking-tight">EvalTrack</span>
            </div>
            <p className="text-gray-500 max-w-sm">
              La solution premium pour la gestion des notes académiques. Simplifiez votre quotidien, concentrez-vous sur l'enseignement.
            </p>
          </div>
          
          <div className="space-y-6">
            <h4 className="font-bold uppercase text-[10px] tracking-widest text-gray-400">Produit</h4>
            <ul className="space-y-4 text-sm text-gray-500 font-medium">
              <li><a href="#" className="hover:text-white transition-colors">Fonctionnalités</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Tarifs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Démo</a></li>
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="font-bold uppercase text-[10px] tracking-widest text-gray-400">Légal</h4>
            <ul className="space-y-4 text-sm text-gray-500 font-medium">
              <li><a href="#" className="hover:text-white transition-colors">Confidentialité</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Conditions</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/5 text-center text-xs text-gray-600">
          © 2025 EvalTrack. Tous droits réservés.
        </div>
      </footer>
    </div>
  )
}
