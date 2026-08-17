import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Check,
  Clock3,
  FileText,
  Info,
  ShieldCheck,
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import StatusBadge from '../../components/student/StatusBadge.jsx'
import { mockStudent } from '../../data/mockData.js'
import { getMockRequests } from '../../services/mockRequestStore.js'

function Timeline({ stages }) {
  return (
    <div className="space-y-0">
      {stages.map((stage, index) => {
        const completed = stage.status === 'completed'
        const current = stage.status === 'current'

        return (
          <div key={stage.key || `${stage.name}-${index}`} className="flex gap-4 min-h-[96px]">
            <div className="flex flex-col items-center">
              <span
                className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center ${
                  completed
                    ? 'bg-primary text-white'
                    : current
                      ? 'bg-primary text-white ring-4 ring-primary/10'
                      : 'bg-[#E9EEF5] text-[#8B97A6]'
                }`}
              >
                {completed ? (
                  <Check size={17} strokeWidth={3} />
                ) : (
                  <span className="text-xs font-black">{index + 1}</span>
                )}
              </span>

              {index < stages.length - 1 && (
                <span
                  className={`w-px flex-1 my-1 ${
                    completed ? 'bg-primary/40' : 'bg-[#DFE5ED]'
                  }`}
                />
              )}
            </div>

            <div className="pt-1 pb-6">
              <p className={`text-sm font-extrabold ${current ? 'text-primary' : 'text-ink'}`}>
                {stage.name}
              </p>

              {stage.role && (
                <p className="mt-1 text-[11px] font-bold text-[#68778A]">
                  {stage.role}{stage.office ? ` • ${stage.office}` : ''}
                </p>
              )}

              <p className="mt-1.5 text-xs leading-5 text-muted">
                {stage.description || (
                  completed
                    ? 'This stage has been completed.'
                    : current
                      ? 'Your request is currently at this stage.'
                      : 'This stage will begin after the previous step is completed.'
                )}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DetailItem({ label, value, accent = false }) {
  if (value === undefined || value === null || value === '') return null

  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
        {label}
      </p>
      <p className={`mt-1 text-sm font-extrabold ${accent ? 'text-primary' : 'text-ink'}`}>
        {value}
      </p>
    </div>
  )
}

function prettyDeliveryType(value) {
  if (!value) return ''
  const normalized = String(value).toLowerCase()
  if (normalized === 'normal') return 'Normal'
  if (normalized === 'express') return 'Express'
  return value
}

function prettyNomineeId(value) {
  if (!value) return 'None'
  const normalized = String(value).toLowerCase()
  if (normalized === 'nid') return 'NID'
  if (normalized === 'student-id') return 'Student ID'
  return value
}

function SubmittedAttachments({ attachments = {} }) {
  const labels = {
    photo: 'Photo',
    certificate: 'Certificate Scan Copy',
    gradeSheet: 'Grade Sheet Scan Copy',
    result: 'Result / Grade Sheet',
    provisionalCertificate: 'Provisional Certificate',
    universityId: 'University ID',
    signature: 'Signature',
    nomineePhoto: 'Nominee Photo',
    nomineeId: 'Nominee ID',
  }

  const items = Object.entries(attachments).filter(([, value]) => Boolean(value))
  if (items.length === 0) return null

  return (
    <div className="mt-7 pt-6 border-t border-[#EDF1F6]">
      <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
        Submitted Attachments
      </p>
      <div className="mt-4 grid sm:grid-cols-2 gap-3">
        {items.map(([key, value]) => (
          <div key={key} className="rounded-xl border border-[#E5EBF3] bg-[#F8FAFD] px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
              {labels[key] || key}
            </p>
            <p className="mt-1 text-xs font-extrabold text-ink break-all">{value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ApplicationDetails({ request }) {
  const data = request.applicationData || {}
  const common = {
    name: data.name || mockStudent.name.toUpperCase(),
    fatherName: data.fatherName || mockStudent.fatherName.toUpperCase(),
    motherName: data.motherName || mockStudent.motherName.toUpperCase(),
    registrationNumber: data.registrationNumber || request.studentId || mockStudent.id,
    email: data.email || mockStudent.email,
    phone: data.phone || mockStudent.phone,
    permanentAddress: data.permanentAddress || mockStudent.permanentAddress,
    session: data.session || mockStudent.session,
    degree: data.degree || mockStudent.degree,
    school: data.school || mockStudent.school,
    department: data.discipline || data.departmentCode || mockStudent.departmentCode,
  }

  const deliveryType = prettyDeliveryType(request.deliveryType)
  const normalizedDelivery = String(request.deliveryType || '').toLowerCase()

  let inferredRate = data.rate
  if (!inferredRate && request.documentType === 'Transcript') {
    inferredRate = normalizedDelivery === 'express' ? 450 : 250
  } else if (!inferredRate && request.documentType === 'Grade Sheet') {
    inferredRate = normalizedDelivery === 'express' ? 230 : 30
  } else if (!inferredRate && request.documentType === 'Certificate') {
    const certificateRates = { provisional: 25, original: 700, duplicate: 800 }
    const certificateKey = String(request.certificateType || '').toLowerCase().split(' ')[0]
    const baseRate = certificateRates[certificateKey] || 0
    inferredRate = baseRate + (normalizedDelivery === 'express' && baseRate ? 200 : 0)
  }

  const rate = inferredRate || ''
  const amount = request.payableAmount || (rate && request.copies ? Number(rate) * Number(request.copies) : '')

  return (
    <div className="mt-8 pt-7 border-t border-[#EDF1F6]">
      <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
        Application Details
      </p>
      <h3 className="mt-1 text-lg font-black text-ink">Submitted Form Information</h3>

      <div className="mt-6">
        <p className="text-sm font-black text-ink">Student Information</p>
        <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-5">
          <DetailItem label="Name" value={common.name} />
          <DetailItem label="Registration Number" value={common.registrationNumber} />
          <DetailItem label="Father Name" value={common.fatherName} />
          <DetailItem label="Mother Name" value={common.motherName} />
          <DetailItem label="Email" value={common.email} />
          <DetailItem label="Phone" value={common.phone} />
          <DetailItem label="Department / Discipline" value={common.department} />
          <DetailItem label="Session" value={common.session} />
          <DetailItem label="Degree" value={common.degree} />
          <DetailItem label="School" value={common.school} />
          <DetailItem label="Permanent Address" value={common.permanentAddress} />
        </div>
      </div>

      {request.documentType === 'Transcript' && (
        <div className="mt-7 pt-6 border-t border-[#EDF1F6]">
          <p className="text-sm font-black text-ink">Transcript Information</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-5">
            <DetailItem label="Delivery Type" value={deliveryType} />
            <DetailItem label="Copies" value={request.copies || 1} />
            <DetailItem label="Rate" value={rate ? `৳${rate}` : ''} />
            <DetailItem label="Payable Amount" value={amount ? `৳${amount}` : ''} />
            <DetailItem label="Expected Delivery Date" value={request.expectedDeliveryDate} />
            <DetailItem label="Additional Details" value={request.remarks || 'None'} />
          </div>
        </div>
      )}

      {request.documentType === 'Grade Sheet' && (
        <div className="mt-7 pt-6 border-t border-[#EDF1F6]">
          <p className="text-sm font-black text-ink">Grade Sheet Information</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-5">
            <DetailItem
              label="Selected Semesters"
              value={Array.isArray(data.selectedSemesters) ? data.selectedSemesters.join(', ') : request.semester}
            />
            <DetailItem label="Delivery Type" value={deliveryType} />
            <DetailItem label="Rate" value={rate ? `৳${rate}` : ''} />
            <DetailItem label="Payable Amount" value={amount ? `৳${amount}` : ''} />
            <DetailItem label="Expected Delivery Date" value={request.expectedDeliveryDate} />
            <DetailItem label="Additional Details" value={request.remarks || 'None'} />
          </div>
        </div>
      )}

      {request.documentType === 'Certificate' && (
        <div className="mt-7 pt-6 border-t border-[#EDF1F6]">
          <p className="text-sm font-black text-ink">Certificate Information</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-5">
            <DetailItem label="Certificate Type" value={request.certificateType} />
            <DetailItem label="Examination" value={data.examinationName} />
            <DetailItem label="Examination Year" value={data.examinationYear} />
            <DetailItem label="Completed Credits" value={data.completedCredits} />
            <DetailItem label="CGPA" value={data.cgpa} />
            <DetailItem label="Letter Grade" value={data.letterGrade} />
            <DetailItem label="Delivery Type" value={deliveryType} />
            <DetailItem label="Copies" value={request.copies || 1} />
            <DetailItem label="Rate" value={rate ? `৳${rate}` : ''} />
            <DetailItem label="Payable Amount" value={amount ? `৳${amount}` : ''} />
            <DetailItem label="Expected Delivery Date" value={request.expectedDeliveryDate} />
            <DetailItem label="Additional Details" value={request.remarks || 'None'} />
          </div>
        </div>
      )}

      {data.nomineeEnabled && (
        <div className="mt-7 pt-6 border-t border-[#EDF1F6]">
          <p className="text-sm font-black text-ink">Nominee Information</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-x-8 gap-y-5">
            <DetailItem label="Nominee Name" value={data.nomineeName} />
            <DetailItem label="Nominee Phone" value={data.nomineePhone} />
            <DetailItem label="Nominee Email" value={data.nomineeEmail} />
            <DetailItem label="ID Document Type" value={prettyNomineeId(data.nomineeIdType)} />
          </div>
        </div>
      )}

      <SubmittedAttachments attachments={data.attachments} />
    </div>
  )
}

function ClearancePanel({ request }) {
  const units = request.clearanceUnits || []
  const cleared = units.filter((unit) => ['cleared', 'no-due'].includes(unit.status)).length

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
            Parallel Clearance
          </p>
          <h2 className="mt-1 text-lg font-black text-ink">Office Approvals</h2>
        </div>
        <span className="px-3 py-1.5 rounded-full bg-primary-soft text-primary text-xs font-extrabold">
          {cleared}/{units.length} Cleared
        </span>
      </div>

      <div className="mt-6 space-y-3">
        {units.map((unit) => {
          const isCleared = ['cleared', 'no-due'].includes(unit.status)
          const isRejected = ['rejected', 'due'].includes(unit.status)
          const isReturned = ['returned', 'edit-requested'].includes(unit.status)

          return (
            <div
              key={unit.key || unit.name}
              className="rounded-2xl border border-[#E5EBF3] px-4 py-4 flex items-start gap-3"
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isCleared
                    ? 'bg-[#E2F4E9] text-[#258357]'
                    : isRejected
                      ? 'bg-[#FCE3E3] text-[#B24747]'
                      : isReturned
                        ? 'bg-[#FCEFD8] text-[#A46516]'
                        : 'bg-[#EDF2F7] text-[#788698]'
                }`}
              >
                {isCleared ? <Check size={15} strokeWidth={3} /> : <Clock3 size={14} />}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-ink">{unit.name}</p>
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted">
                    {unit.status === 'no-due' ? 'No Due' : unit.status === 'edit-requested' ? 'Edit Requested' : unit.status === 'locked' ? 'Waiting' : unit.status || 'Pending'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">{unit.role}</p>
                {unit.updatedAt && (
                  <p className="mt-1 text-[10px] text-[#8B97A6]">Updated {unit.updatedAt}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function RequestDetails() {
  const navigate = useNavigate()
  const { requestId } = useParams()

  const request = getMockRequests().find((item) => item.id === requestId)

  if (!request) {
    return (
      <StudentPageShell
        eyebrow="Student Portal"
        title="Request Not Found"
        description="The request you are trying to view could not be found."
      >
        <button
          type="button"
          onClick={() => navigate('/student/requests')}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-extrabold"
        >
          <ArrowLeft size={16} />
          Back to My Requests
        </button>
      </StudentPageShell>
    )
  }

  const isClearance = request.documentType === 'Clearance'

  return (
    <StudentPageShell
      eyebrow="Student Portal"
      title="Request Details"
      description="View the full status and processing information for this request."
    >
      <button
        type="button"
        onClick={() => navigate('/student/requests')}
        className="mb-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary"
      >
        <ArrowLeft size={16} />
        Back to My Requests
      </button>

      <div className="grid xl:grid-cols-[1.15fr_0.85fr] gap-5">
        <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-[#EDF1F6]">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex items-start gap-4">
                <span className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                  {isClearance ? <ShieldCheck size={22} /> : <FileText size={22} />}
                </span>

                <div>
                  <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                    {request.id}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    <h2 className="text-2xl font-black text-ink">
                      {isClearance ? 'University Clearance' : request.documentType}
                    </h2>
                    <StatusBadge status={request.status} />
                  </div>

                  <p className="mt-2 text-sm text-muted">Submitted on {request.submittedAt}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
              Request Information
            </p>

            <div className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Request Type
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">
                  {isClearance ? 'University Clearance' : request.documentType}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Current Stage
                </p>
                <p className="mt-1 text-sm font-extrabold text-primary">{request.currentStage}</p>
              </div>

              {!isClearance && request.currentRole && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Responsible Role
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">{request.currentRole}</p>
                </div>
              )}

              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Purpose
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">
                  {request.purpose || 'Not specified'}
                </p>
              </div>

              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Submitted
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">{request.submittedAt}</p>
              </div>

              {request.deliveryType && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Delivery Type
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">{prettyDeliveryType(request.deliveryType)}</p>
                </div>
              )}

              {request.expectedDeliveryDate && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Expected Delivery
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">{request.expectedDeliveryDate}</p>
                </div>
              )}

              {request.semester && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Semester
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">{request.semester}</p>
                </div>
              )}

              {request.certificateType && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Certificate Type
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">{request.certificateType}</p>
                </div>
              )}

              {request.copies && !isClearance && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                    Copies
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-ink">{request.copies}</p>
                </div>
              )}
            </div>

            {!isClearance && <ApplicationDetails request={request} />}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5 sm:p-6">
            {isClearance ? (
              <ClearancePanel request={request} />
            ) : (
              <>
                <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">
                  Processing Timeline
                </p>
                <h2 className="mt-1 text-lg font-black text-ink">Request Progress</h2>
                <div className="mt-6">
                  <Timeline stages={request.stages || []} />
                </div>
              </>
            )}
          </section>

          {request.status === 'Action Required' && (
            <section className="rounded-[24px] bg-[#FFF8EC] border border-[#F2DFC1] p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle size={20} className="text-[#A46516] mt-0.5" />
                <div>
                  <h3 className="text-sm font-black text-[#8B5B16]">Student Action Required</h3>
                  <p className="mt-2 text-xs leading-6 text-[#7C6849]">
                    {request.actionMessage || 'An officer has requested a correction. Update the requested information and resubmit the application.'}
                  </p>
                </div>
              </div>
            </section>
          )}

          {request.status === 'Ready for Collection' && (
            <section className="rounded-[24px] bg-[#EAF8F0] border border-[#CDE8D9] p-5">
              <div className="flex items-start gap-3">
                <Info size={20} className="text-[#258357] mt-0.5" />
                <div>
                  <h3 className="text-sm font-black text-[#276D4C]">Ready for Collection</h3>
                  <p className="mt-2 text-xs leading-6 text-[#4E7663]">
                    Processing is complete. Please collect the document from the designated university delivery counter during office hours.
                  </p>
                </div>
              </div>
            </section>
          )}

          {request.status === 'Cleared' && (
            <section className="rounded-[24px] bg-[#EAF8F0] border border-[#CDE8D9] p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck size={20} className="text-[#258357] mt-0.5" />
                <div>
                  <h3 className="text-sm font-black text-[#276D4C]">Clearance Completed</h3>
                  <p className="mt-2 text-xs leading-6 text-[#4E7663]">
                    All required offices have cleared this request. The student is eligible to proceed with a certificate application.
                  </p>
                </div>
              </div>
            </section>
          )}

          <section className="rounded-[24px] border border-[#E2EAF5] bg-white p-5">
            <div className="flex items-center gap-3">
              <CalendarDays size={18} className="text-primary" />
              <div>
                <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#8995A5]">
                  Submitted Date
                </p>
                <p className="mt-1 text-sm font-extrabold text-ink">{request.submittedAt}</p>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </StudentPageShell>
  )
}
