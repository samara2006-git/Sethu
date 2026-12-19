import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';

export default function LandingPage() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [fieldImgFailed, setFieldImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wide text-[#3B6998]">
                Two-Level Emergency Relief Coordination
              </p>
              <h1 className="font-display text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B365D] leading-[1.12]" style={{ textWrap: 'balance' }}>
                Verified local relief, coordinated from ward to central command.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                ReliefLink connects affected residents, area-based Field Coordinators, central command,
                verified NGOs, and dispatch volunteers in one structured response workflow.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/register" className="px-6 py-3 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] transition-colors whitespace-nowrap">
                  Request Assistance or Join
                </Link>
                <Link to="/login" className="px-6 py-3 text-sm font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md hover:bg-[#DBEAFE] transition-colors whitespace-nowrap">
                  Coordinator & Partner Sign In
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImgFailed ? (
                  <img
                    src="/images/coordination_hero.jpg"
                    alt="Emergency relief coordination team reviewing regional maps and supply logs"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 bg-[#EFF6FF] text-[#1B365D]">
                    <p className="text-sm font-medium">Regional Emergency Operations Center</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#3B6998]">Coordination Workflow</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1B365D] mt-2">
              How ReliefLink processes emergency needs
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { num: '01.', title: 'Community Submission', body: 'Residents submit resource requirements linked to their area Field Coordinator.' },
              { num: '02.', title: 'Field Verification', body: 'Field Coordinators inspect local reports, review duplicate warnings, and escalate verified needs.' },
              { num: '03.', title: 'Central Prioritization', body: 'The Main Coordinator compares regional severity, approves Aid Needs, and allocates NGO stock.' },
              { num: '04.', title: 'Volunteer Dispatch', body: 'Volunteers accept assignments, update transit status, and record signed delivery acknowledgements.' },
            ].map((step) => (
              <div key={step.num} className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
                <span className="font-mono-num text-sm font-medium text-[#1E7A56]">{step.num}</span>
                <h3 className="font-display text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="about" className="bg-white border-t border-b border-slate-200">
          <div id="network" className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                {!fieldImgFailed ? (
                  <img
                    src="/images/field_dispatch.jpg"
                    alt="Volunteers loading water containers and medical supply crates into a relief van"
                    referrerPolicy="no-referrer"
                    onError={() => setFieldImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 bg-[#ECFDF5] text-[#1E7A56]">
                    <p className="text-sm font-medium">Field Dispatch & Logistics</p>
                  </div>
                )}
              </div>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium text-[#1E7A56]">Organizations & Volunteers</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1B365D]">
                Structured roles with clear accountability
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Partner NGOs verify official NIT registration details before publishing inventory. Area coordinators
                verify community requests locally, central command prioritizes and allocates stock atomically, and
                volunteers complete the last mile with documented delivery acknowledgements.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between text-xs text-slate-500">
          <span>ReliefLink — Emergency Relief Coordination & Resource Management System</span>
          <div className="flex items-center gap-6">
            <Link to="/login" className="hover:text-slate-900">Sign In</Link>
            <Link to="/register" className="hover:text-slate-900">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
