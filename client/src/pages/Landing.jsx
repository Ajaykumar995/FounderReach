import { Link } from 'react-router-dom';
import { 
  Users, 
  Target, 
  Mail, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight,
  ChevronRight,
  Layers,
  Sparkles,
  Zap
} from 'lucide-react';

export function Landing() {
  return (
    <div className="min-h-screen bg-white selection:bg-primary-100 selection:text-primary-900">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Target className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-navy-900 tracking-tight">FounderReach</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-navy-600 hover:text-primary-600 transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm font-medium text-navy-600 hover:text-primary-600 transition-colors">How It Works</a>
              <Link to="/login" className="text-sm font-medium text-navy-600 hover:text-primary-600 transition-colors">Sign In</Link>
              <Link 
                to="/register" 
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-full hover:bg-primary-700 transition-all shadow-sm shadow-primary-200"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold mb-6 animate-fade-in">
              <Sparkles className="w-3 h-3" />
              <span>AI-Powered Founder Outreach</span>
            </div>
            <h1 className="text-5xl lg:text-6xl font-extrabold text-navy-900 tracking-tight mb-6 leading-[1.1]">
              Turn your ambition into <span className="text-primary-600">meaningful</span> founder connections.
            </h1>
            <p className="text-xl text-navy-600 leading-relaxed mb-10">
              Discover startup founders who align with your skills, experience, and interests. Create thoughtful personalized outreach and manage every connection in one place.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                to="/register" 
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-primary-600 rounded-full hover:bg-primary-700 transition-all shadow-lg shadow-primary-200 group"
              >
                Discover Your Founders
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a 
                href="#how-it-works" 
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-navy-900 bg-navy-50 rounded-full hover:bg-navy-100 transition-all"
              >
                Explore How It Works
              </a>
            </div>
          </div>

          <div className="relative max-w-5xl mx-auto">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 to-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
            <div className="relative bg-white border border-navy-100 rounded-2xl shadow-2xl overflow-hidden">
              <img 
                src="/src/assets/hero.png" 
                alt="FounderReach Product Preview" 
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
        
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary-50/50 blur-3xl"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-50/50 blur-3xl"></div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-20 bg-navy-50/50 border-y border-navy-100" id="features">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            <div className="flex flex-col gap-4">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-navy-100">
                <Users className="text-primary-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">Profile-based Discovery</h3>
              <p className="text-navy-600 leading-relaxed">
                We match you with founders based on your specific education, skills, and projects, ensuring relevance.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-navy-100">
                <Target className="text-primary-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">Explainable Matching</h3>
              <p className="text-navy-600 leading-relaxed">
                Understand exactly why a founder is a good match for you with our detailed AI-driven relevance scores.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-navy-100">
                <Mail className="text-primary-600 w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-navy-900">Organized Outreach</h3>
              <p className="text-navy-600 leading-relaxed">
                Keep track of all your conversations and follow-ups in one centralized, professional dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 lg:py-32" id="how-it-works">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl lg:text-4xl font-bold text-navy-900 mb-4">How FounderReach Works</h2>
            <p className="text-navy-600 max-w-2xl mx-auto">
              A simple, four-step process to help you connect with the right founders and land your next opportunity.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-navy-100 -translate-y-1/2 hidden lg:block -z-0"></div>
            
            {[
              { 
                step: "01", 
                title: "Create Profile", 
                desc: "Add your background, skills, and projects to help us understand your potential.",
                icon: Layers
              },
              { 
                step: "02", 
                title: "Discover Founders", 
                desc: "Search through our curated database of Indian startup founders and see matches.",
                icon: Users
              },
              { 
                step: "03", 
                title: "Generate Emails", 
                desc: "Use local AI to draft personalized, thoughtful outreach messages in seconds.",
                icon: Sparkles
              },
              { 
                step: "04", 
                title: "Track Outreach", 
                desc: "Manage your drafts and track your progress through the entire process.",
                icon: TrendingUp
              }
            ].map((item, i) => (
              <div key={i} className="relative bg-white p-8 rounded-2xl border border-navy-100 shadow-sm hover:shadow-md transition-shadow z-10">
                <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center text-sm font-bold mb-6">
                  {item.step}
                </div>
                <div className="flex items-center gap-3 mb-4">
                  <item.icon className="w-5 h-5 text-navy-400" />
                  <h3 className="font-bold text-navy-900">{item.title}</h3>
                </div>
                <p className="text-sm text-navy-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section className="py-24 bg-navy-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-primary-300 text-xs font-semibold mb-6">
                <Zap className="w-3 h-3" />
                <span>AI Email Studio</span>
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold mb-6 leading-tight">
                Craft the perfect pitch with local AI power.
              </h2>
              <p className="text-navy-300 text-lg mb-8 leading-relaxed">
                FounderReach uses Ollama to run high-performance AI models locally, ensuring your data stays private while generating world-class personalized outreach.
              </p>
              <ul className="space-y-4">
                {[
                  "Context-aware draft generation",
                  "Explainable matching insights",
                  "Safe test sending capabilities",
                  "Full control over every draft"
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-navy-100">
                    <CheckCircle2 className="w-5 h-5 text-primary-400" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-primary-500/20 rounded-full blur-3xl"></div>
              <div className="relative bg-navy-800 rounded-xl border border-navy-700 shadow-2xl p-4">
                <div className="flex items-center gap-2 mb-4 border-b border-navy-700 pb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500/50"></div>
                </div>
                <div className="space-y-4">
                  <div className="h-4 w-3/4 bg-navy-700 rounded animate-pulse"></div>
                  <div className="h-4 w-1/2 bg-navy-700 rounded animate-pulse"></div>
                  <div className="space-y-2 pt-4">
                    <div className="h-2 w-full bg-navy-700/50 rounded"></div>
                    <div className="h-2 w-full bg-navy-700/50 rounded"></div>
                    <div className="h-2 w-5/6 bg-navy-700/50 rounded"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-white border-t border-navy-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Target className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-navy-900">FounderReach</span>
            </div>
            
            <div className="flex gap-8">
              <a href="#" className="text-sm text-navy-500 hover:text-navy-900 transition-colors">Privacy Policy</a>
              <a href="#" className="text-sm text-navy-500 hover:text-navy-900 transition-colors">Terms of Service</a>
              <a href="#" className="text-sm text-navy-500 hover:text-navy-900 transition-colors">Contact</a>
            </div>
            
            <p className="text-sm text-navy-400">
              © {new Date().getFullYear()} FounderReach. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
