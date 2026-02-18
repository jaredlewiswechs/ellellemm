import { SCENARIOS } from '@/lib/scenarios'

function MathBlock({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-2 px-3 py-2 bg-ios-gray6 dark:bg-gray-800 rounded font-mono text-xs text-gray-700 dark:text-gray-300 overflow-x-auto">
      {children}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h2 className="text-xs font-semibold text-ios-gray1 uppercase tracking-wider mb-2 px-1">
        {title}
      </h2>
      <div className="bg-white dark:bg-gray-900 rounded-ios shadow-ios p-4">
        {children}
      </div>
    </div>
  )
}

export default function AboutPage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="nav-bar px-4 py-3">
        <p className="text-xs text-ios-blue font-medium uppercase tracking-wider">System</p>
        <h1 className="large-title">About</h1>
      </div>

      <div className="px-4 pt-4 pb-8 space-y-0">

        {/* Hero */}
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-ios-xl p-5 mb-6 text-white shadow-ios-lg">
          <div className="text-4xl mb-2">⚗️</div>
          <h2 className="text-xl font-bold mb-1">ellellemm</h2>
          <p className="text-blue-100 text-sm leading-relaxed">
            A two-system agent stack: Ada proposes, Newton decides.
            Every action is verified against Ω before it exists.
          </p>
        </div>

        <Section title="The Core Math">
          <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white mb-1">Bézier Path (proposal geometry)</p>
              <MathBlock>
                x(t) = Σ B&#x2090;&#8205;<sub>i,n</sub>(t) · P<sub>i</sub>{'  '}t∈[0,1]{'\n'}
                B&#x2090;&#8205;<sub>i,n</sub>(t) = C(n,i)·(1-t)^(n-i)·t^i
              </MathBlock>
              <p className="text-xs text-ios-gray1">
                P₀ = start state · Pₙ = goal · middle Pᵢ = adjustable handles.
                Ada proposes a Bézier curve through state space.
              </p>
            </div>

            <div>
              <p className="font-semibold text-gray-900 dark:text-white mb-1">Ω (admissible envelope)</p>
              <MathBlock>Ω ⊆ 𝒳{'  '}(set of legal states)</MathBlock>
              <p className="text-xs text-ios-gray1">
                Hard constraints must never be violated.
                Soft constraints are penalized.
              </p>
            </div>

            <div>
              <p className="font-semibold text-gray-900 dark:text-white mb-1">fin / finfr (Newton verdicts)</p>
              <MathBlock>
                ∀t∈[0,T], x(t)∈Ω  →  <span className="text-ios-green">fin</span>{'\n'}
                ∃t∈[0,T]: x(t)∉Ω  →  <span className="text-ios-red">finfr</span> + witness
              </MathBlock>
              <p className="text-xs text-ios-gray1">
                Witness = (t*, x(t*), constraint violated). The minimal proof of failure.
              </p>
            </div>
          </div>
        </Section>

        <Section title="Agent Loop">
          <div className="space-y-3">
            {[
              { n: '1', label: 'Propose', desc: 'Ada (puter.js LLM) proposes Bézier control points P₀…Pₙ', icon: '📐', color: 'text-ios-blue' },
              { n: '2', label: 'Verify', desc: 'Newton samples x(t) adaptively and checks every constraint', icon: '🔬', color: 'text-ios-indigo' },
              { n: '3', label: 'fin?', desc: 'If all t satisfy Ω → fin. Commit artifact to ledger.', icon: '✅', color: 'text-ios-green' },
              { n: '4', label: 'finfr → Witness', desc: 'Emit witness (t*, x*, violated constraint). Feed to Ada.', icon: '🔍', color: 'text-ios-red' },
              { n: '5', label: 'Repair', desc: 'Ada adjusts middle handles conditioned on witness.', icon: '🔧', color: 'text-ios-orange' },
            ].map((step) => (
              <div key={step.n} className="flex items-start gap-3">
                <div className={`w-7 h-7 rounded-full bg-ios-gray6 dark:bg-gray-800 flex items-center justify-center text-sm flex-shrink-0 ${step.color}`}>
                  {step.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{step.label}</p>
                  <p className="text-xs text-ios-gray1">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Roles">
          <div className="space-y-3 text-sm">
            <div className="flex gap-3 items-start">
              <span className="text-2xl">🤖</span>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Ada — Probabilistic Proposer</p>
                <p className="text-xs text-ios-gray1">
                  Uses puter.js (free browser AI, Claude claude-sonnet-4-6) to generate candidate Bézier
                  control points. Ada is always wrong sometimes — that&apos;s fine.
                  Newton catches it.
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <span className="text-2xl">⚖️</span>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Newton — Deterministic Governor</p>
                <p className="text-xs text-ios-gray1">
                  Checks every proposal against Ω via adaptive sampling.
                  Returns fin or finfr + witness. Newton&apos;s verdict is final.
                  Ada never decides.
                </p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <span className="text-2xl">📋</span>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">Ledger — Reproducibility</p>
                <p className="text-xs text-ios-gray1">
                  Every run emits JSONL events. Proposals, verdicts, witnesses,
                  repairs. Exportable for audit and fine-tuning data.
                </p>
              </div>
            </div>
          </div>
        </Section>

        <Section title="Scenarios">
          <div className="space-y-3">
            {SCENARIOS.map((s) => (
              <div key={s.id} className="flex gap-3 items-start">
                <span className="text-2xl">{s.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{s.name}</p>
                  <p className="text-xs text-ios-gray1">{s.description}</p>
                  <p className="text-[10px] text-ios-gray2 font-mono mt-0.5">
                    {s.constraintSet.stateDimension}D · {s.constraintSet.constraints.length} constraints
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Tech Stack">
          <div className="space-y-2 text-sm">
            {[
              ['Next.js 14', 'App Router, TypeScript, Vercel deploy'],
              ['puter.js', 'Free browser AI — Claude claude-sonnet-4-6 as Ada'],
              ['Tailwind CSS', 'Apple HIG design tokens + mobile-first'],
              ['Bézier math', 'Pure TS: bernstein, evaluate, derivative, adaptive sampler'],
              ['Newton verifier', 'Adaptive sampling · witness minimization'],
              ['Ledger', 'Append-only JSONL via localStorage · exportable'],
            ].map(([name, desc]) => (
              <div key={name} className="flex items-start gap-2 py-1 border-b border-ios-gray5 dark:border-gray-800 last:border-0">
                <span className="font-semibold text-gray-900 dark:text-white w-28 flex-shrink-0">{name}</span>
                <span className="text-xs text-ios-gray1">{desc}</span>
              </div>
            ))}
          </div>
        </Section>

        <div className="text-center text-[10px] text-ios-gray2 pb-4">
          ellellemm · Bézier·Ω·Newton · puter.js Ada · Vercel
        </div>
      </div>
    </div>
  )
}
