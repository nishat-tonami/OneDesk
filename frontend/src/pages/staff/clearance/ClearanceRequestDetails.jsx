import {
  ArrowLeft,
  Building2,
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
import {
  getClearanceRequestById,
  getClearanceOfficeSummary,
  getMyClearanceOffice,
  updateClearanceRequest,
} from '../../../services/clearanceRequestStore.js'

function getSessionFromRegistration(registration) {
  const year = String(registration || '').slice(0, 4)
  if (!/^20\d{2}$/.test(year)) return '—'
  const start = year.slice(2)
  const end = String(Number(start) + 1).padStart(2, '0')
  return `${start}-${end}`
}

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


function OwnOfficeReview({ unit, office }) {
  const isHead = office?.level === 'head'

  return (
    <div className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-ink">
            {isHead ? 'Stage' : 'Office'}
          </p>
          <h2 className="mt-1 text-lg font-black text-ink">{office?.name || 'Clearance Office'}</h2>
        </div>
        <span className="text-sm font-black text-ink">{unit?.status || 'pending'}</span>
      </div>

      {isHead && unit?.remarks && (
        <div className="mt-5 rounded-xl border border-[#E3EAF4] bg-[#FAFCFF] p-4 text-sm">
          <p className="leading-6 text-ink">{unit.remarks}</p>
        </div>
      )}
    </div>
  )
}

export default function ClearanceRequestDetails() {
  const { requestId } = useParams()
  const [version, setVersion] = useState(0)
  const request = useMemo(() => getClearanceRequestById(requestId), [requestId, version])
  const myOffice = getMyClearanceOffice()
  const summary = request ? getClearanceOfficeSummary(request) : null
  const isHead = myOffice?.level === 'head'
  const isDepartmentRole = myOffice?.key === 'department'

  function handleAction(id, action, note) {
    const result = updateClearanceRequest(id, action, note)
    if (result.success) setVersion((value) => value + 1)
    return result
  }

  if (!request) {
    return (
      <StaffLayout title="Application Not Found" description="The clearance request could not be found or is not available to this account.">
        <Link to="/staff/clearance/applications" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-primary">
          <ArrowLeft size={16} /> Back to Clearance Applications
        </Link>
      </StaffLayout>
    )
  }

  const data = request.applicationData || {}

  return (
    <StaffLayout
      title="Clearance Application Details"
      description=""
    >
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link to="/staff/clearance/applications" className="inline-flex items-center gap-2 text-sm font-extrabold text-primary">
          <ArrowLeft size={16} /> Back to Clearance Applications
        </Link>
        {isHead && (
          <RequestActivityLog
            request={request}
            clearanceOfficeFilter={myOffice?.office || ''}
          />
        )}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <OwnOfficeReview unit={summary?.unit} office={myOffice} />

          {summary?.unit?.status === 'head-rejected' && (
            <section className="rounded-2xl border border-[#E5A9A9] bg-[#FFF8F8] p-5">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[#B33D3D]">
                Returned by Office Head
              </p>
              <p className="mt-2 text-sm font-bold leading-6 text-ink">
                {summary?.unit?.headRemarks || 'The Office Head returned this application for further review.'}
              </p>
            </section>
          )}

          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
            <h2 className="text-lg font-black text-ink">{myOffice?.designation || 'Clearance Office'}</h2>
            <div className="mt-5">
              <ClearanceActionPanel request={request} onAction={handleAction} />
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <div className="space-y-5">
            <section className="rounded-2xl border border-[#DDE6F2] bg-white p-5">
              <h3 className="text-xs font-black uppercase tracking-[0.12em] text-muted">Request Details & Summary</h3>
              <div className="mt-4 rounded-2xl border border-[#E4EAF3] bg-[#FAFCFF] p-4">
                <p className="text-sm text-muted">ID: <span className="font-black text-ink">{request.id}</span></p>
                <p className="mt-1 text-sm text-muted">Applicant: <span className="font-black text-ink">{request.studentName}</span></p>
                <p className="mt-1 text-sm text-muted">{request.studentId} • {request.department}</p>
                <p className="mt-1 text-sm text-muted">Status: <span className="font-black text-ink">{request.status}</span> | Stage: <span className="font-black text-ink">{summary?.unit?.status || 'Office Review'}</span></p>
              </div>
            </section>

            <section className="rounded-2xl border border-[#DDE6F2] bg-white p-5">
              <h3 className="text-xs font-black uppercase tracking-[0.12em] text-muted">Application Information</h3>
              <div className="mt-4 rounded-2xl border border-[#E4EAF3] bg-[#FAFCFF] p-4">
                <p className="text-sm text-muted">Document: <span className="font-black text-ink">Clearance</span></p>
                <p className="mt-1 text-sm text-muted">Submitted: <span className="font-black text-ink">{request.submittedAt || request.createdAt || '—'}</span></p>

              </div>
            </section>

            <section className="rounded-2xl border border-[#DDE6F2] bg-white p-5">
              <h3 className="text-xs font-black uppercase tracking-[0.12em] text-muted">Academic Information</h3>
              <div className="mt-4 rounded-2xl border border-[#E4EAF3] bg-[#FAFCFF] p-4">
                <p className="text-sm text-muted">Registration: <span className="font-black text-ink">{data.registrationNumber || request.studentId}</span></p>
                <p className="mt-1 text-sm text-muted">Department: <span className="font-black text-ink">{request.department}</span></p>
                <p className="mt-1 text-sm text-muted">Session: <span className="font-black text-ink">{getSessionFromRegistration(data.registrationNumber || request.studentId)}</span></p>
                <p className="mt-1 text-sm text-muted">Degree: <span className="font-black text-ink">{data.degree || 'Bachelor of Science (Engineering)'}</span></p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </StaffLayout>
  )
}
