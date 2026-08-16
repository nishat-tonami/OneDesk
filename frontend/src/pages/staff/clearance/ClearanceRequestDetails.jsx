import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import RequestActivityLog from '../../../components/staff/RequestActivityLog.jsx'
import ClearanceActionPanel from '../../../components/staff/clearance/ClearanceActionPanel.jsx'
import ClearanceStatusBadge from '../../../components/staff/clearance/ClearanceStatusBadge.jsx'
import {
  getClearanceRequestById,
  getMyClearanceOffice,
  updateClearanceRequest,
} from '../../../services/clearanceRequestStore.js'

function DetailItem({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-[#E4EAF3] bg-[#FAFCFF] p-4">
      <div className="flex items-start gap-3">
        {Icon && (
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF2FD] text-[#2D68C4]">
            <Icon size={15} />
          </span>
        )}
        <div className="min-w-0">
          <p className="text-[10px] font-black uppercase tracking-[0.08em] text-muted">{label}</p>
          <p className="mt-1 break-words text-sm font-extrabold text-ink">{value || '—'}</p>
        </div>
      </div>
    </div>
  )
}

function OfficeProgress({ request }) {
  return (
    <div className="space-y-3">
      {request.clearanceUnits.map((unit, index) => {
        const isLocked = unit.status === 'locked'
        const isNoDue = unit.status === 'no-due'
        return (
          <div key={unit.key} className="rounded-2xl border border-[#E1E8F1] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isNoDue ? 'bg-[#E8F7ED] text-[#278052]' : isLocked ? 'bg-[#F0F3F7] text-[#8591A0]' : 'bg-[#EAF2FD] text-[#2D68C4]'}`}>
                  {isNoDue ? <CheckCircle2 size={17} /> : isLocked ? <LockKeyhole size={15} /> : <Clock3 size={16} />}
                </span>
                <div>
                  <p className="text-sm font-black text-ink">{index + 1}. {unit.name}</p>
                  <p className="mt-1 text-xs text-muted">{unit.role}</p>
                </div>
              </div>
              <ClearanceStatusBadge status={unit.status} />
            </div>

            {(unit.officerName || unit.remarks) && (
              <div className="mt-3 border-t border-[#EDF1F6] pt-3 text-xs leading-5 text-muted">
                {unit.officerName && (
                  <p><span className="font-extrabold text-ink">Handled by:</span> {unit.officerName}{unit.officerId ? ` (${unit.officerId})` : ''}</p>
                )}
                {unit.remarks && (
                  <p className="mt-1"><span className="font-extrabold text-ink">Remarks:</span> {unit.remarks}</p>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function ClearanceRequestDetails() {
  const { requestId } = useParams()
  const [version, setVersion] = useState(0)
  const request = useMemo(() => getClearanceRequestById(requestId), [requestId, version])
  const myOffice = getMyClearanceOffice()

  function handleAction(id, action, note) {
    const result = updateClearanceRequest(id, action, note)
    if (result.success) setVersion((value) => value + 1)
    return result
  }

  if (!request) {
    return (
      <StaffLayout eyebrow="University Clearance" title="Application Not Found" description="The clearance request could not be found or is not available to this account.">
        <Link to="/staff/clearance/applications" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-primary">
          <ArrowLeft size={16} /> Back to Clearance Applications
        </Link>
      </StaffLayout>
    )
  }

  const data = request.applicationData || {}
  const state = request.clearanceProgress || {}

  return (
    <StaffLayout
      eyebrow="University Clearance"
      title="Clearance Application Details"
      description="Review the student's clearance information, office decisions, and complete the action assigned to your office."
    >
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/staff/clearance/applications" className="inline-flex items-center gap-2 text-sm font-extrabold text-primary">
          <ArrowLeft size={16} /> Back to Clearance Applications
        </Link>
        <RequestActivityLog request={request} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDF1F6] pb-5">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">{request.id}</p>
                <h2 className="mt-1 text-xl font-black text-ink">{request.studentName}</h2>
                <p className="mt-1 text-sm text-muted">Registration: {request.studentId}</p>
              </div>
              <ClearanceStatusBadge status={request.status} />
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <DetailItem label="Full Name" value={data.name || request.studentName} icon={UserRound} />
              <DetailItem label="Registration Number" value={data.registrationNumber || request.studentId} icon={UserRound} />
              <DetailItem label="Email" value={data.email || request.email} icon={Mail} />
              <DetailItem label="Phone" value={data.phone || request.phone} icon={Phone} />
              <DetailItem label="Department" value={`${request.department || ''}${request.departmentCode ? ` (${request.departmentCode})` : ''}`} icon={Building2} />
              <DetailItem label="School" value={data.school || request.school} icon={Building2} />
              <div className="sm:col-span-2">
                <DetailItem label="Permanent Address" value={data.permanentAddress || request.permanentAddress} icon={MapPin} />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">Clearance Progress</p>
                <h2 className="mt-1 text-xl font-black text-ink">Office Decisions</h2>
                <p className="mt-1 text-sm text-muted">Six offices clear in parallel. The Department Head signs last.</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-black text-primary">{state.parallelNoDue || 0}/{state.parallelTotal || 6}</p>
                <p className="text-[11px] font-bold text-muted">Initial No Due</p>
              </div>
            </div>
            <div className="mt-5">
              <OfficeProgress request={request} />
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">Your Office</p>
            <h2 className="mt-1 text-lg font-black text-ink">{myOffice?.name || 'Clearance Office'}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Record your office decision for this student. Due and Edit Request actions require a reason.
            </p>
            <div className="mt-5">
              <ClearanceActionPanel request={request} onAction={handleAction} />
            </div>
          </section>

          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">Workflow Rule</p>
            <h2 className="mt-1 text-lg font-black text-ink">Department is the final clearance</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Library, Central Store & Inventory, Student Counseling & Guidance, Student Union, Medical Centre, and Hall / Provost must all record No Due before the Department Head can complete final clearance.
            </p>
          </section>
        </div>
      </div>
    </StaffLayout>
  )
}
