import { ArrowLeft } from 'lucide-react'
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
  canCurrentOfficerAct,
} from '../../../services/clearanceRequestStore.js'

const OFFICER_STATUS_LABELS = {
  pending: 'Pending Review',
  'head-pending': 'Awaiting Head Approval',
  'no-due': 'Approved — No Due',
  approved: 'Approved',
  due: 'Due Recorded',
  'edit-requested': 'Correction Requested',
  'head-rejected': 'Returned for Review',
  locked: 'Locked',
}

const HEAD_STATUS_LABELS = {
  ...OFFICER_STATUS_LABELS,
  'head-pending': 'Awaiting Your Approval',
}

function formatStageStatus(status, isHead) {
  const labels = isHead ? HEAD_STATUS_LABELS : OFFICER_STATUS_LABELS
  return labels[status] || 'Pending Review'
}

function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function getSessionFromRegistration(registration) {
  const year = String(registration || '').slice(0, 4)
  if (!/^20\d{2}$/.test(year)) return '—'
  const start = year.slice(2)
  const end = String(Number(start) + 1).padStart(2, '0')
  return `${start}-${end}`
}

function OwnOfficeReview({ unit, office, officeLabel }) {
  const isHead = office?.level === 'head'

  return (
    <div className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-ink">
            {isHead ? 'Stage' : 'Office'}
          </p>
          <h2 className="mt-1 text-lg font-black text-ink">
            {officeLabel || office?.name || 'Clearance Office'}
          </h2>
        </div>
        <span className="text-sm font-black text-ink">
          {formatStageStatus(unit?.status, isHead)}
        </span>
      </div>

      {isHead && unit?.remarks && (
        <div className="mt-5 rounded-xl border border-[#E3EAF4] bg-[#FAFCFF] p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            Verified by {unit.officerName || `${office?.officerDesignation || 'Clearance'} Officer`}
            {formatDate(unit.updatedAt) && ` • ${formatDate(unit.updatedAt)}`}
          </p>
          <p className="mt-2 leading-6 text-ink">{unit.remarks}</p>
        </div>
      )}

      {!isHead && (unit?.dueReason || unit?.remarks) && (
        <div className="mt-5 rounded-xl border border-[#E3EAF4] bg-[#FAFCFF] p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            Your Recorded Note
            {formatDate(unit.updatedAt) && ` • ${formatDate(unit.updatedAt)}`}
          </p>
          <p className="mt-2 leading-6 text-ink">{unit.dueReason || unit.remarks}</p>
        </div>
      )}
    </div>
  )
}

export default function ClearanceRequestDetails() {
  const { requestId } = useParams()
  const [version, setVersion] = useState(0)
  const request = useMemo(
    () => getClearanceRequestById(requestId),
    [requestId, version]
  )
  const myOffice = getMyClearanceOffice()
  const summary = request ? getClearanceOfficeSummary(request) : null
  const isHead = myOffice?.level === 'head'
  const permission = request ? canCurrentOfficerAct(request) : { allowed: false }
  const showActionSection = permission.allowed || summary?.unit?.status === 'head-pending'
  const officeLabel = myOffice?.key === 'department' && request
    ? `${request.departmentCode || request.department || 'Department'} Department`
    : null

  function handleAction(id, action, note) {
    const result = updateClearanceRequest(id, action, note)
    if (result.success) setVersion((value) => value + 1)
    return result
  }

  if (!request) {
    return (
      <StaffLayout
        title="Application Not Found"
        description="The clearance request could not be found or is not available to this account."
      >
        <Link
          to="/staff/clearance/applications"
          className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-primary"
        >
          <ArrowLeft size={16} /> Back to Clearance Applications
        </Link>
      </StaffLayout>
    )
  }

  const data = request.applicationData || {}

  return (
    <StaffLayout title="Clearance Application Details" description="">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/staff/clearance/applications"
          className="inline-flex items-center gap-2 text-sm font-extrabold text-primary"
        >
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
        {/* Left Column: Office Status & Action Panel */}
        <div className="space-y-5">
          <OwnOfficeReview
            unit={summary?.unit}
            office={myOffice}
            officeLabel={officeLabel}
          />

          {summary?.unit?.status === 'head-rejected' && (
            <section className="rounded-2xl border border-[#E5A9A9] bg-[#FFF8F8] p-5">
              <p className="text-xs font-black uppercase tracking-[0.12em] text-[#B33D3D]">
                Returned by Office Head
              </p>
              <p className="mt-2 text-sm font-bold leading-6 text-ink">
                {summary?.unit?.headRemarks ||
                  'The Office Head returned this application for further review.'}
              </p>
            </section>
          )}

          {showActionSection && (
            <section className="rounded-2xl border border-[#DDE6F2] bg-white p-6">
              <h2 className="text-lg font-black text-ink">
                {myOffice?.designation || 'Clearance Office'}
              </h2>
              <div className="mt-5">
                <ClearanceActionPanel
                  request={request}
                  onAction={handleAction}
                />
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Summaries & Information Sidebars */}
        <div className="space-y-5">
          {/* Request Details & Summary */}
          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-5">
            <h3 className="text-xs font-black uppercase tracking-[0.12em] text-muted">
              Request Details & Summary
            </h3>
            <div className="mt-4 rounded-2xl border border-[#E4EAF3] bg-[#FAFCFF] p-4">
              <p className="text-sm text-muted">
                ID:{' '}
                <span className="font-black text-ink">{request.id}</span>
              </p>
              <p className="mt-1 text-sm text-muted">
                Applicant:{' '}
                <span className="font-black text-ink">
                  {request.studentName}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted">
                {request.studentId} • {request.department}
              </p>
              <p className="mt-1 text-sm text-muted">
                Submitted:{' '}
                <span className="font-black text-ink">
                  {request.submittedAt || request.createdAt || '—'}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted">
                Status:{' '}
                <span className="font-black text-ink">
                  {request.status}
                </span>{' '}
                | Stage:{' '}
                <span className="font-black text-ink">
                  {formatStageStatus(summary?.unit?.status, isHead)}
                </span>
              </p>

            </div>
          </section>

          {/* Academic Information */}
          <section className="rounded-2xl border border-[#DDE6F2] bg-white p-5">
            <h3 className="text-xs font-black uppercase tracking-[0.12em] text-muted">
              Academic Information
            </h3>
            <div className="mt-4 rounded-2xl border border-[#E4EAF3] bg-[#FAFCFF] p-4">
              <p className="text-sm text-muted">
                Registration:{' '}
                <span className="font-black text-ink">
                  {data.registrationNumber || request.studentId}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted">
                Department:{' '}
                <span className="font-black text-ink">
                  {request.department}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted">
                Session:{' '}
                <span className="font-black text-ink">
                  {getSessionFromRegistration(
                    data.registrationNumber || request.studentId
                  )}
                </span>
              </p>
              <p className="mt-1 text-sm text-muted">
                Degree:{' '}
                <span className="font-black text-ink">
                  {data.degree || 'Bachelor of Science (Engineering)'}
                </span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </StaffLayout>
  )
}