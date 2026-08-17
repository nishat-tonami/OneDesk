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
import ClearanceStatusBadge from '../../../components/staff/clearance/ClearanceStatusBadge.jsx'
import {
  getClearanceRequestById,
  getClearanceOfficeSummary,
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


function OwnOfficeReview({ unit, office }) {
  const isHead = office?.level === 'head'

  return (
    <div className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
            {isHead ? 'Officer Recommendation' : 'Your Office'}
          </p>
          <h2 className="mt-1 text-lg font-black text-ink">{office?.name || 'Clearance Office'}</h2>
          {isHead && (
            <p className="mt-1 text-sm text-muted">Review the No Due recommendation submitted by your Clearance Officer.</p>
          )}
        </div>
        <ClearanceStatusBadge status={unit?.status} />
      </div>

      {isHead && unit?.officerName && (
        <div className="mt-5 rounded-xl border border-[#E3EAF4] bg-[#FAFCFF] p-4 text-sm">
          <p className="font-extrabold text-ink">Recommended by</p>
          <p className="mt-1 text-muted">{unit.officerName}{unit.officerId ? ` (${unit.officerId})` : ''}</p>
          {unit.remarks && (
            <p className="mt-3 leading-6 text-ink"><span className="font-extrabold">Remarks:</span> {unit.remarks}</p>
          )}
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
      <StaffLayout eyebrow="University Clearance" title="Application Not Found" description="The clearance request could not be found or is not available to this account.">
        <Link to="/staff/clearance/applications" className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-primary">
          <ArrowLeft size={16} /> Back to Clearance Applications
        </Link>
      </StaffLayout>
    )
  }

  const data = request.applicationData || {}

  return (
    <StaffLayout
      eyebrow="University Clearance"
      title="Clearance Application Details"
      description={
        isHead
          ? `Review the recommendation submitted by the ${myOffice?.officerDesignation || 'Clearance Officer'} and make the final decision for this office.`
          : isDepartmentRole
            ? 'Review the departmental clearance after all six initial office heads have approved the application.'
            : 'Review the student information and record the decision for your own clearance office.'
      }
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

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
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

        </div>

        <div className="space-y-5">
          <OwnOfficeReview unit={summary?.unit} office={myOffice} />

          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
              {isHead ? 'Office Head Decision' : 'Your Action'}
            </p>
            <h2 className="mt-1 text-lg font-black text-ink">{myOffice?.designation || 'Clearance Office'}</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {isHead
                ? 'Accept to complete clearance for this office, or Reject to return the recommendation to the Clearance Officer.'
                : `No Due is forwarded to the ${myOffice?.headDesignation || 'Office Head'} for final approval. Due and Edit Request remain with this office/student workflow.`}
            </p>
            <div className="mt-5">
              <ClearanceActionPanel request={request} onAction={handleAction} />
            </div>
          </section>
        </div>
      </div>
    </StaffLayout>
  )
}
