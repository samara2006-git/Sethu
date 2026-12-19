import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function LandingPage() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [fieldImgFailed, setFieldImgFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-wide text-[#3B6998]">
                Two-Level Emergency Relief Coordination
              </p>
              <h1
                className="font-display text-4xl lg:text-5xl font-semibold tracking-tight text-[#1B365D] leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Verified local relief, coordinated from ward to central command.
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                ReliefLink connects affected residents, area-based Field Coordinators, central command,
                verified NGOs, and dispatch volunteers in one structured response workflow. Every resource
                allocation is verified on the ground and tracked through final delivery acknowledgement.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/register"
                  className="px-6 py-3 text-sm font-medium text-white bg-[#1B365D] rounded-md hover:bg-[#142847] transition-colors whitespace-nowrap"
                >
                  Request Assistance or Join
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3 text-sm font-medium text-[#1B365D] bg-[#EFF6FF] border border-[#BFDBFE] rounded-md hover:bg-[#DBEAFE] transition-colors whitespace-nowrap"
                >
                  Coordinator & Partner Sign In
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[320px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/relieflink_coordination_hero_1797577184421.jpg"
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

          {/* Grounded Role Scope Strip */}
          <div className="max-w-7xl mx-auto px-6 pb-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg bg-[#F8FAFC] divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              <div className="p-5">
                <p className="text-xs text-slate-500">Coordination Structure</p>
                <p className="font-display text-lg font-semibold text-[#1B365D] mt-1">Two-Tier Verification</p>
                <p className="text-xs text-slate-600 mt-1">Local field checks before central allocation</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-500">Partner Vetting</p>
                <p className="font-display text-lg font-semibold text-[#1B365D] mt-1">Admin NIT Review</p>
                <p className="text-xs text-slate-600 mt-1">Approved NGOs publish verified stock</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-500">Stock Integrity</p>
                <p className="font-display text-lg font-semibold text-[#1B365D] mt-1">Atomic Allocation</p>
                <p className="text-xs text-slate-600 mt-1">Transactional stock locks prevent oversupply</p>
              </div>
              <div className="p-5">
                <p className="text-xs text-slate-500">Last-Mile Closure</p>
                <p className="font-display text-lg font-semibold text-[#1B365D] mt-1">Signed Delivery Log</p>
                <p className="text-xs text-slate-600 mt-1">Volunteer status updates and receipt proof</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-medium text-[#3B6998]">Coordination Workflow</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1B365D] mt-2">
              How ReliefLink processes emergency needs
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Automation assists with duplicate warnings and priority ranking, while human coordinators retain
              authority over field verification, emergency approval, and stock allocation.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01.',
                title: 'Community Submission',
                body: 'Residents submit resource requirements with location, urgency, and affected headcount. Each user is linked to their area Field Coordinator.',
              },
              {
                num: '02.',
                title: 'Field Verification',
                body: 'Field Coordinators inspect local reports, review duplicate warnings, verify actual conditions, and consolidate requests for escalation.',
              },
              {
                num: '03.',
                title: 'Central Prioritization',
                body: 'The Main Coordinator compares emergencies across areas, approves official Aid Needs, and allocates stock from verified organizations.',
              },
              {
                num: '04.',
                title: 'Volunteer Dispatch',
                body: 'Assigned volunteers pick up allocated supplies, update transit milestones, and record a final delivery acknowledgement upon handoff.',
              },
            ].map((step) => (
              <div key={step.num} className="bg-white border border-slate-200 rounded-lg p-6 space-y-3">
                <span className="font-mono-num text-sm font-medium text-[#1E7A56]">{step.num}</span>
                <h3 className="font-display text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About & Partner Network */}
        <section id="about" className="bg-white border-t border-b border-slate-200">
          <div id="network" className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                {!fieldImgFailed ? (
                  <img
                    src="/src/assets/images/relieflink_field_dispatch_1797577187585.jpg"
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

            <div className="lg:col-span-7 space-y-8">
              <div>
                <p className="text-xs font-medium text-[#1E7A56]">Organizations & Volunteers</p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#1B365D] mt-2">
                  Structured roles with clear accountability
                </h2>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                  Every participant operates inside a dedicated workspace aligned with verified responsibilities.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm font-semibold text-slate-900">Partner Organizations</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    NGOs register with official NIT or government credentials. Once verified by an Administrator,
                    they publish live resource offers and track allocated versus remaining stock.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm font-semibold text-slate-900">Dispatch Volunteers</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Volunteers accept assigned deliveries, update transit stages from pickup to handoff, and file
                    delivery acknowledgements visible to both Field and Main Coordinators.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm font-semibold text-slate-900">Area Field Coordinators</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Ward coordinators supervise local community users, inspect incoming reports, review duplicate
                    alerts, and escalate verified emergencies upward.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm font-semibold text-slate-900">Main Command</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Central command compares regional severity, approves Aid Needs, and executes conflict-free
                    stock allocations across affected districts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-[#1B365D]">ReliefLink</span>
            <span>Emergency Relief Coordination & Resource Management System</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="/ReliefLink.zip" download="ReliefLink.zip" className="hover:text-slate-900">Download Project (.zip)</a>
            <Link to="/login" className="hover:text-slate-900">Sign In</Link>
            <Link to="/register" className="hover:text-slate-900">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
