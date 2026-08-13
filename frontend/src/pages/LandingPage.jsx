import {
  ArrowRight,
  Bell,
  ClipboardCheck,
  FileText,
  History,
  LayoutDashboard,
  Route,
  ShieldCheck,
  University,
} from 'lucide-react'

import { Link } from 'react-router-dom'


const features = [
  {
    icon: LayoutDashboard,
    title: 'One student dashboard',
    description:
      'See notices, active requests, recent activity, and quick actions from one place.',
  },
  {
    icon: Route,
    title: 'Visible workflow',
    description:
      'Follow each request through the administrative stages required for that document.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based processing',
    description:
      'University offices handle only the requests and actions assigned to their responsibilities.',
  },
  {
    icon: History,
    title: 'Request history',
    description:
      'Keep an understandable timeline of major processing actions and status changes.',
  },
]


const steps = [
  {
    title: 'Submit a request',
    description:
      'Choose the academic document and provide the required information.',
  },
  {
    title: 'Office processing begins',
    description:
      'The request follows the administrative stages required for that document.',
  },
  {
    title: 'Track the progress',
    description:
      'See the current stage and respond if any correction is requested.',
  },
  {
    title: 'Ready for collection',
    description:
      'The student is informed when the document can be collected from the office.',
  },
]


const recentRequests = [
  ['Certificate', 'Ready for collection'],
  ['Transcript', 'Department review'],
  ['Grade Sheet', 'Submitted'],
]


function getGreeting() {
  const hour = new Date().getHours()

  if (hour < 12) {
    return 'Good morning'
  }

  if (hour < 17) {
    return 'Good afternoon'
  }

  return 'Good evening'
}


function SimpleNavbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">

        <Link
          to="/"
          className="flex items-center gap-2"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <University size={20} />
          </div>

          <div>
            <p className="font-black text-slate-900">
              SUST OneDesk
            </p>

            <p className="text-xs text-slate-500">
              Academic Services Portal
            </p>
          </div>
        </Link>


        <div className="flex items-center gap-3">

          <a
            href="#features"
            className="hidden text-sm font-semibold text-slate-600 hover:text-blue-600 sm:block"
          >
            Features
          </a>

          <a
            href="#how-it-works"
            className="hidden text-sm font-semibold text-slate-600 hover:text-blue-600 sm:block"
          >
            How it works
          </a>

          <Link
            to="/login"
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
          >
            Login
          </Link>

        </div>

      </div>
    </header>
  )
}


function SimpleFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">

      <div className="mx-auto max-w-7xl px-5 py-8">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <p className="font-bold text-slate-900">
              SUST OneDesk
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Student Academic Services Portal
            </p>
          </div>

          <p className="text-sm text-slate-400">
            SUST OneDesk © 2026
          </p>

        </div>

      </div>

    </footer>
  )
}


function FeatureCard({
  icon: Icon,
  title,
  description,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">

      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={21} />
      </div>

      <h3 className="mt-5 text-lg font-black text-slate-900">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>

    </div>
  )
}


function WorkflowStep({
  number,
  title,
  description,
  last,
}) {
  return (
    <div className="flex gap-4">

      <div className="flex flex-col items-center">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
          {number}
        </div>

        {!last && (
          <div className="mt-2 h-full min-h-12 w-px bg-slate-200" />
        )}

      </div>


      <div className="pb-8">

        <h3 className="text-lg font-black text-slate-900">
          {title}
        </h3>

        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
          {description}
        </p>

      </div>

    </div>
  )
}


export default function LandingPage() {

  const greeting = getGreeting()

  /*
   * We are temporarily avoiding getCurrentUser()
   * because the landing page must work even if
   * authentication/localStorage has an issue.
   */

  const currentUser = null

  const portalPath = '/login'


  return (
    <div className="min-h-screen bg-white text-slate-900">

      {/* =========================
          NAVBAR
      ========================= */}

      <SimpleNavbar />


      <main>

        {/* =========================
            HERO SECTION
        ========================= */}

        <section
          id="home"
          className="relative overflow-hidden bg-slate-50"
        >

          <div className="absolute right-[-100px] top-[-80px] h-[500px] w-[500px] rounded-full bg-blue-100" />

          <div className="absolute right-[100px] top-[100px] h-[300px] w-[300px] rounded-full bg-blue-200 opacity-50" />


          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:px-10 lg:py-28">

            {/* LEFT */}

            <div>

              <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-blue-600">

                <University size={15} />

                OneDesk for SUST

              </div>


              <h1 className="mt-6 text-5xl font-black leading-tight tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">

                Request.
                <br />

                Track.
                <br />

                <span className="text-blue-600">
                  Collect.
                </span>

              </h1>


              <p className="mt-7 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">

                A single academic services portal that shows students exactly
                where their document request is in the university process.

              </p>


              <div className="mt-9 flex flex-col gap-3 sm:flex-row">

                <Link
                  to={portalPath}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-blue-700"
                >

                  {currentUser
                    ? 'Open Dashboard'
                    : 'Enter Portal'}

                  <ArrowRight size={17} />

                </Link>


                <a
                  href="#features"
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-extrabold text-slate-700 hover:border-blue-300 hover:text-blue-600"
                >
                  Explore features
                </a>

              </div>

            </div>


            {/* RIGHT DASHBOARD PREVIEW */}

            <div className="relative min-h-[480px]">

              <div className="absolute right-0 top-0 w-full rounded-3xl bg-blue-600 p-6 text-white shadow-2xl sm:p-8 lg:w-[94%]">

                <div className="flex items-start justify-between">

                  <div>

                    <p className="text-xs font-bold uppercase tracking-widest text-white/70">
                      Student overview
                    </p>

                    <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                      {greeting}, Student
                    </h2>

                  </div>


                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20">

                    <Bell size={20} />

                  </div>

                </div>


                <div className="mt-8 grid grid-cols-2 gap-3">

                  <div className="rounded-2xl bg-white/15 p-5">

                    <p className="text-xs text-white/70">
                      Active Requests
                    </p>

                    <p className="mt-1 text-3xl font-black">
                      2
                    </p>

                  </div>


                  <div className="rounded-2xl bg-white p-5 text-slate-900">

                    <div className="flex items-center gap-3">

                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                        <Route size={20} />

                      </span>


                      <div>

                        <p className="text-xs text-slate-500">
                          Current stage
                        </p>

                        <p className="text-sm font-extrabold">
                          Department Review
                        </p>

                      </div>

                    </div>

                  </div>

                </div>


                <div className="mt-4 rounded-2xl bg-white p-5 text-slate-900">

                  <div className="flex items-center justify-between gap-4">

                    <div>

                      <p className="text-xs text-slate-500">
                        Transcript request
                      </p>

                      <p className="mt-1 text-base font-black">
                        OD-2026-0148
                      </p>

                    </div>


                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-600">
                      In progress
                    </span>

                  </div>


                  <div className="mt-6 h-2 overflow-hidden rounded-full bg-slate-100">

                    <div className="h-full w-[68%] rounded-full bg-blue-600" />

                  </div>


                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">

                    <span>Submitted</span>

                    <span>Processing</span>

                    <span>Collection</span>

                  </div>

                </div>

              </div>


              {/* RECENT REQUESTS */}

              <div className="absolute bottom-0 left-0 w-[75%] rounded-3xl border border-slate-200 bg-white p-5 shadow-xl sm:w-[65%]">

                <p className="mb-4 text-xs font-black text-slate-900">
                  Recent requests
                </p>


                <div className="space-y-4">

                  {recentRequests.map(
                    ([document, status]) => (

                      <div
                        key={document}
                        className="flex items-center gap-3"
                      >

                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                          <FileText size={16} />

                        </span>


                        <div className="min-w-0">

                          <p className="text-sm font-extrabold text-slate-900">
                            {document}
                          </p>

                          <p className="text-xs text-slate-500">
                            {status}
                          </p>

                        </div>


                        <ClipboardCheck
                          size={16}
                          className="ml-auto text-blue-600"
                        />

                      </div>

                    )
                  )}

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* =========================
            FEATURES
        ========================= */}

        <section
          id="features"
          className="bg-white py-20 sm:py-24"
        >

          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

            <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr]">

              <div>

                <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                  Built around clarity
                </p>

                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                  No more wondering where a request is.
                </h2>

                <p className="mt-5 max-w-md text-base leading-7 text-slate-500">
                  OneDesk keeps the student-facing experience simple even when
                  several university offices are involved behind the scenes.
                </p>

              </div>


              <div className="grid gap-4 sm:grid-cols-2">

                {features.map((feature) => (
                  <FeatureCard
                    key={feature.title}
                    {...feature}
                  />
                ))}

              </div>

            </div>

          </div>

        </section>


        {/* =========================
            HOW IT WORKS
        ========================= */}

        <section
          id="how-it-works"
          className="border-y border-slate-200 bg-slate-50 py-20 sm:py-24"
        >

          <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">

            <div>

              <p className="text-xs font-black uppercase tracking-widest text-blue-600">
                Simple process
              </p>

              <h2 className="mt-3 max-w-xl text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                One clear journey from request to collection.
              </h2>

              <p className="mt-6 max-w-lg text-base leading-8 text-slate-500">
                The student sees a simple progression even when several
                university offices are involved behind the scenes.
              </p>

            </div>


            <div>

              {steps.map((step, index) => (

                <WorkflowStep
                  key={step.title}
                  number={index + 1}
                  title={step.title}
                  description={step.description}
                  last={index === steps.length - 1}
                />

              ))}

            </div>

          </div>

        </section>

      </main>


      {/* =========================
          FOOTER
      ========================= */}

      <SimpleFooter />

    </div>
  )
}