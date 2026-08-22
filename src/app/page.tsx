"use client";
import Link from "next/link";
import { Leaf, Activity, Camera, BrainCircuit, BarChart3, BellRing, ArrowRight } from "lucide-react";

const STEPS = [
  { num: 1, icon: <Activity size={24} />, title: "Produce Intake", desc: "Raw goods enter the facility for initial baseline assessment.", bg: "bg-white", dark: false },
  { num: 2, icon: <Camera size={24} />, title: "Sensor Fusion", desc: "Cameras and environmental sensors capture detailed physical and atmospheric data.", bg: "bg-white", dark: false },
  { num: 3, icon: <BrainCircuit size={24} />, title: "AI Analysis", desc: "Machine learning models process vast data points to detect subtle anomalies.", bg: "bg-[#1B3A2D]", dark: true },
  { num: 4, icon: <BarChart3 size={24} />, title: "Quality Assessment", desc: "Comprehensive scoring based on size, color, blemish detection, and firmness estimates.", bg: "bg-white", dark: false },
  { num: 5, icon: <BellRing size={24} />, title: "Actionable Insight", desc: "Predictive spoilage alerts and routing recommendations to minimize waste and maximize value.", bg: "bg-white", dark: false },
];

const FEATURES = [
  { icon: "📡", title: "Monitor", desc: "Continuously track environmental conditions including temperature, humidity, and ethylene gas levels in real-time to ensure optimal storage environments." },
  { icon: "🔬", title: "Analyze", desc: "Our AI seamlessly combines visual imagery with environmental sensor data, creating a holistic profile of produce health over time." },
  { icon: "✅", title: "Decide", desc: "Accurately evaluate current quality and predict spoilage risk windows, empowering proactive decision-making for inventory management." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5EFE4] text-[#1B3A2D] font-sans selection:bg-[#1B3A2D] selection:text-white">
      {/* Navbar - Glassmorphism */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-16 bg-[#F5EFE4]/70 backdrop-blur-md border-b border-[#E2DAD0]">
        <div className="flex items-center gap-2">
          <Leaf className="w-5 h-5 text-[#2D5A40]" />
          <span className="text-lg font-bold text-[#1B3A2D] tracking-tight">Navya</span>
        </div>
        <nav className="hidden md:flex gap-8">
          {["Solutions", "Technology", "About"].map((l) => (
            <a key={l} href={`#${l.toLowerCase()}`} className="text-sm font-medium text-[#4A5E50] hover:text-[#1B3A2D] transition-colors">
              {l}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/signin" className="hidden sm:block text-sm font-semibold text-[#1B3A2D] hover:opacity-80 transition-opacity">
            Log In
          </Link>
          <Link href="/signin" className="bg-[#1B3A2D] text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-[#2D5A40] transition-colors shadow-sm">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-32 px-6 md:px-12 flex flex-col items-center text-center">
        {/* Soft Background Glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[radial-gradient(ellipse,rgba(45,90,64,0.06)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute top-20 -left-10 w-72 h-72 bg-[radial-gradient(circle,rgba(217,119,6,0.06)_0%,transparent_70%)] pointer-events-none" />
        <div className="absolute top-10 -right-10 w-72 h-72 bg-[radial-gradient(circle,rgba(45,90,64,0.06)_0%,transparent_70%)] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-[#E2DAD0] rounded-full px-4 py-1.5 text-xs font-medium text-[#4A5E50] mb-8 shadow-sm">
            <Leaf size={14} className="text-[#2D5A40]" />
            Intelligent Post-Harvest Analysis
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-[#1B3A2D] leading-[1.1] mb-6">
            Smarter Post-Harvest <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1B3A2D] to-[#4A5E50]">Quality Monitoring</span>
          </h1>

          <p className="text-base md:text-lg text-[#4A5E50] max-w-xl mx-auto mb-10 leading-relaxed">
            Monitor produce conditions, understand quality, predict spoilage risk, and make better decisions with intelligent sensing and AI.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center w-full sm:w-auto">
            <Link href="/signin" className="flex items-center justify-center gap-2 bg-[#1B3A2D] text-white px-8 py-3.5 rounded-full font-semibold hover:bg-[#2D5A40] transition-all shadow-md hover:shadow-lg">
              Start Free Trial <ArrowRight size={16} />
            </Link>
            <a href="#workflow" className="flex items-center justify-center bg-transparent text-[#1B3A2D] px-8 py-3.5 rounded-full font-semibold border border-[#E2DAD0] hover:bg-[#E2DAD0]/30 transition-colors">
              How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-24 px-6 md:px-12 border-t border-[#E2DAD0]/50 bg-white/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-[#1B3A2D] mb-3">The Navya Workflow</h2>
            <p className="text-[#8A9A8E] text-lg max-w-2xl mx-auto">A seamless journey from harvest to insight.</p>
          </div>

          {/* Top 3 Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {STEPS.slice(0, 3).map((s) => (
              <div key={s.num} className={`${s.bg} rounded-2xl p-8 transition-transform hover:-translate-y-1 shadow-sm border ${s.dark ? 'border-transparent' : 'border-[#E2DAD0]'}`}>
                <div className={`mb-6 p-3 inline-flex rounded-xl ${s.dark ? 'bg-white/10 text-white' : 'bg-[#F5EFE4] text-[#2D5A40]'}`}>
                  {s.icon}
                </div>
                <div className={`text-xs font-bold tracking-widest uppercase mb-2 ${s.dark ? 'text-white/50' : 'text-[#8A9A8E]'}`}>
                  Step {s.num}
                </div>
                <h3 className={`text-xl font-bold mb-3 ${s.dark ? 'text-white' : 'text-[#1B3A2D]'}`}>
                  {s.title}
                </h3>
                <p className={`text-sm leading-relaxed ${s.dark ? 'text-white/70' : 'text-[#4A5E50]'}`}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Bottom 2 Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STEPS.slice(3).map((s) => (
              <div key={s.num} className="bg-white rounded-2xl p-8 transition-transform hover:-translate-y-1 shadow-sm border border-[#E2DAD0]">
                <div className="mb-6 p-3 inline-flex rounded-xl bg-[#F5EFE4] text-[#2D5A40]">
                  {s.icon}
                </div>
                <div className="text-xs font-bold tracking-widest uppercase text-[#8A9A8E] mb-2">
                  Step {s.num}
                </div>
                <h3 className="text-xl font-bold text-[#1B3A2D] mb-3">{s.title}</h3>
                <p className="text-sm text-[#4A5E50] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="solutions" className="py-24 px-6 md:px-12 bg-white border-t border-[#E2DAD0]/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex flex-col">
                <div className="w-14 h-14 rounded-2xl bg-[#F5EFE4] flex items-center justify-center text-2xl mb-6 shadow-inner">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-[#1B3A2D] mb-4">{f.title}</h3>
                <p className="text-[#4A5E50] text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / Footer */}
      <footer className="bg-[#1B3A2D] text-white py-16 px-6 md:px-12 text-center">
        <div className="max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold mb-6">Ready to optimize your supply chain?</h2>
          <Link href="/signin" className="inline-block bg-white text-[#1B3A2D] px-8 py-3.5 rounded-full font-bold hover:bg-[#F5EFE4] transition-colors shadow-lg">
            Join Navya Today
          </Link>
        </div>
        <div className="border-t border-white/10 pt-8 text-sm text-white/50">
          © 2026 Navya Agricultural Intelligence · Smart India Hackathon
        </div>
      </footer>
    </div>
  );
}
