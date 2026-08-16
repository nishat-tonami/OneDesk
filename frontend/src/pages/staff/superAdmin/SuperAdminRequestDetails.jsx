import { ArrowLeft, FileText, Paperclip } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import RequestActivityLog from '../../../components/staff/RequestActivityLog.jsx'
import SuperAdminActionPanel from '../../../components/staff/superAdmin/SuperAdminActionPanel.jsx'
import SuperAdminStatusBadge from '../../../components/staff/superAdmin/SuperAdminStatusBadge.jsx'
import { getSuperAdminRequestById, updateSuperAdminRequest } from '../../../services/superAdminRequestStore.js'

function DetailItem({ label, value }) {
  return (
    <div>
      <p className="text-[11px] font-black uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-1 text-sm font-extrabold text-ink break-words">{value || '—'}</p>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-black text-ink">{title}</h2>
      <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    </section>
  )
}

function listRoute(type) {
  if (type === 'Clearance') return '/staff/super-admin/clearance'
  if (type === 'Transcript') return '/staff/super-admin/transcripts'
  if (type === 'Certificate') return '/staff/super-admin/certificates'
  return '/staff/super-admin/grade-sheets'
}

function readableAttachmentLabel(key) {
  const labels = {
    photo: 'Student Photo', certificate: 'Certificate', gradeSheet: 'Grade Sheet', result: 'Result / Grade Sheet',
    universityId: 'University ID', provisionalCertificate: 'Provisional Certificate', signature: 'Signature',
    nomineePhoto: 'Nominee Photo', nomineeId: 'Nominee ID',
  }
  return labels[key] || key
}

export default function SuperAdminRequestDetails() {
  const { requestId } = useParams()
  const [request, setRequest] = useState(null)

  function refresh() {
    setRequest(getSuperAdminRequestById(requestId))
  }

  useEffect(() => { refresh() }, [requestId])

  const data = request?.applicationData || {}
  const attachments = useMemo(
    () => Object.entries(data.attachments || {}).filter(([, value]) => Boolean(value)),
    [data.attachments],
  )

  if (!request) {
    return (
      <StaffLayout eyebrow="Super Administration" title="Application Not Found">
        <div className="mt-7 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center text-sm text-muted">The requested application could not be found.</div>
      </StaffLayout>
    )
  }

  function handleAction(action, note) {
    const result = updateSuperAdminRequest(request.id, action, note)
    if (result?.success) refresh()
    return result
  }

  return (
    <StaffLayout
      eyebrow="Global Application Control"
      title={`${request.documentType} Application`}
      description="Review the complete request, processing stage and administrative activity before applying an override action."
    >
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link to={listRoute(request.documentType)} className="inline-flex items-center gap-2 text-sm font-extrabold text-primary">
          <ArrowLeft size={17} /> Back to {request.documentType} Applications
        </Link>
        <div className="flex items-center gap-2">
          <RequestActivityLog request={request} />
          <SuperAdminStatusBadge status={request.status} />
        </div>
      </div>

      <section className="mt-5 rounded-2xl border border-[#D7E3F3] bg-[#F7FAFF] p-5 sm:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">{request.id}</p>
            <h2 className="mt-2 text-xl font-black text-ink">{request.studentName}</h2>
            <p className="mt-1 text-sm text-muted">{request.studentId} · {request.departmentCode || request.department || '—'}</p>
          </div>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4 xl:min-w-[620px]">
            <DetailItem label="Document" value={request.documentType} />
            <DetailItem label="Current Stage" value={request.currentStage} />
            <DetailItem label="Submitted" value={request.submittedAt} />
            <DetailItem label="Delivery" value={request.deliveryType || '—'} />
          </div>
        </div>

        {request.superAdminRemarks && (
          <div className="mt-5 rounded-xl border border-[#DDE6F3] bg-white px-4 py-3">
            <p className="text-xs font-black text-muted">LATEST SUPER ADMIN REMARKS</p>
            <p className="mt-1 text-sm text-ink">{request.superAdminRemarks}</p>
          </div>
        )}

        <div className="mt-5 border-t border-[#DCE6F2] pt-5">
          <SuperAdminActionPanel request={request} onAction={handleAction} />
          {request.documentType === 'Clearance' && !['Cleared', 'Rejected'].includes(request.status) && (
            <p className="mt-2 text-xs font-bold text-muted">Accept immediately grants full clearance; Reject immediately closes the clearance application.</p>
          )}
        </div>
      </section>

      <div className="mt-5 space-y-5">
        <Section title="Student Information">
          <DetailItem label="Name" value={data.name || request.studentName} />
          <DetailItem label="Registration Number" value={data.registrationNumber || request.studentId} />
          <DetailItem label="Department" value={data.department || data.discipline || request.department || request.departmentCode} />
          <DetailItem label="School / Institute" value={data.school || request.school} />
          <DetailItem label="Email" value={data.email || request.email} />
          <DetailItem label="Phone" value={data.phone || request.phone} />
          <DetailItem label="Permanent Address" value={data.permanentAddress || request.permanentAddress} />
          {data.fatherName && <DetailItem label="Father Name" value={data.fatherName} />}
          {data.motherName && <DetailItem label="Mother Name" value={data.motherName} />}
        </Section>

        {request.documentType === 'Clearance' ? (
          <section className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-black text-ink">Clearance Progress</h2>
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {(request.clearanceUnits || []).map((unit) => (
                <div key={unit.key} className="flex items-center justify-between gap-4 rounded-xl border border-[#E3EAF3] bg-[#FAFCFF] px-4 py-3">
                  <div>
                    <p className="text-sm font-extrabold text-ink">{unit.name}</p>
                    {unit.officerName && <p className="mt-1 text-xs text-muted">{unit.officerName} {unit.officerId ? `· ${unit.officerId}` : ''}</p>}
                  </div>
                  <span className="whitespace-nowrap text-xs font-black capitalize text-primary">{String(unit.status || 'pending').replaceAll('-', ' ')}</span>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <Section title={`${request.documentType} Information`}>
            {request.documentType === 'Certificate' && <DetailItem label="Certificate Type" value={request.certificateType || data.certificateType} />}
            {request.documentType === 'Certificate' && <DetailItem label="CGPA" value={data.cgpa} />}
            {request.documentType === 'Certificate' && <DetailItem label="Examination Year" value={data.examinationYear} />}
            {request.documentType === 'Grade Sheet' && <DetailItem label="Selected Semesters" value={Array.isArray(data.selectedSemesters) ? data.selectedSemesters.join(', ') : request.semester} />}
            {request.documentType === 'Transcript' && <DetailItem label="Copies" value={request.copies} />}
            <DetailItem label="Delivery Type" value={request.deliveryType} />
            <DetailItem label="Payable Amount" value={request.payableAmount ? `৳${request.payableAmount}` : '—'} />
            <DetailItem label="Expected Delivery" value={request.expectedDeliveryDate} />
          </Section>
        )}

        {attachments.length > 0 && (
          <section className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2"><Paperclip size={18} className="text-primary" /><h2 className="text-lg font-black text-ink">Submitted Attachments</h2></div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {attachments.map(([key, filename]) => (
                <div key={key} className="flex items-start gap-3 rounded-xl border border-[#E2EAF5] bg-[#FAFCFF] px-4 py-3">
                  <FileText size={17} className="mt-0.5 shrink-0 text-primary" />
                  <div className="min-w-0"><p className="text-xs font-extrabold text-ink">{readableAttachmentLabel(key)}</p><p className="mt-1 break-all text-xs text-muted">{filename}</p></div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </StaffLayout>
  )
}
