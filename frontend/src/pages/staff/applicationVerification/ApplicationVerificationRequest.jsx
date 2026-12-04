import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ExternalLink, FileText, GraduationCap, Hash, User } from 'lucide-react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import StageActionPanel from '../../../components/staff/StageActionPanel.jsx'
import ApplicationTimeline from '../../../components/staff/ApplicationTimeline.jsx'
import client from '../../../services/api/client.js'
import { STAGE_NAME } from '../../../services/documentApplications.js'
import { formatDate, formatDateTime, label, tierLabel, toMoney } from '../../../utils/applicationLabels.js'

const QUEUE_PATH = '/staff/application-verification/dashboard'
const METHOD = { ONLINE_GATEWAY: 'Online Gateway', MFS: 'MFS (bKash etc.)', SONALI_CHALLAN: 'Sonali Bank Challan' }
// Attachments the system cannot auto-check (FRD: "supporting documents").
const SUPPORTING_KINDS = ['CERTIFICATE_SCAN', 'GRADESHEET_SCAN']

// Per-stage wording for the shared action panel. Which buttons show comes from the server.
const PANEL_OVERRIDES = {
    SCRUTINY_FRONT: {
        APPROVE: {
            label: 'Approve & Forward',
            header: 'APPROVE & FORWARD',
            description: 'Payment and attachments are valid. Approving confirms you checked them manually. Forwards to the Department Head.',
        },
        EDIT_REQUEST: { description: 'Ask the student to fix the payment details or re-upload unclear documents.' },
        REJECT: { description: 'Reject for fundamental problems only, such as a fake challan. This ends processing for this request.' },
    },
    CENTRAL_AUDIT: {
        APPROVE: {
            label: 'Approve & Forward',
            header: 'APPROVE & FORWARD',
            description: 'Results are finalized and the student is centrally eligible. Forwards to Document Generation.',
        },
        SEND_BACK: {
            description: 'Return to the Department Head, for example if the requested scope looks wrong. The student does not see this remark.',
        },
        EDIT_REQUEST: { description: 'Ask the student to correct their application and resubmit.' },
        REJECT: { description: 'Reject this application. This ends processing for this request.' },
    },
}

function successText(action, stage) {
    switch (action) {
        case 'APPROVE':
            return stage === 'SCRUTINY_FRONT'
                ? 'Application approved and forwarded to the Department Head.'
                : 'Application approved and forwarded to Document Generation.'
        case 'SEND_BACK':
            return 'Application sent back to the Department Head.'
        case 'EDIT_REQUEST':
            return 'Correction request sent to the student.'
        case 'REJECT':
            return 'Application rejected.'
        default:
            return 'Action recorded.'
    }
}

export default function ApplicationVerificationRequest() {
    const { requestId } = useParams()
    const [request, setRequest] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [justActed, setJustActed] = useState(null)

    const load = useCallback(async () => {
        try {
            const { data } = await client.get(`/applications/${requestId}`)
            setRequest(data)
            setError('')
        } catch (err) {
            setRequest(null)
            setError(err.response?.data?.message ?? 'Could not load the application.')
        } finally {
            setLoading(false)
        }
    }, [requestId])

    useEffect(() => {
        setLoading(true)
        setJustActed(null)
        load()
    }, [load])

    // Throws on failure; the action panel catches it and shows the message.
    async function handleAction(action, remark) {
        const stageBefore = request.currentStage
        await client.post(`/applications/${requestId}/actions`, { type: action, remark })
        setJustActed({ action, stage: stageBefore })
        await load()   // the application has moved on, so allowedActions is now empty
    }

    if (loading || !request) {
        return (
            <StaffLayout eyebrow="Application Verification Desk" title={loading ? 'Loading…' : 'Application Not Found'}>
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                    <p className="text-sm text-muted">{loading ? 'Loading application…' : error || 'The requested application could not be found.'}</p>
                    {!loading && (
                        <Link to={QUEUE_PATH} className="mt-4 inline-block text-sm font-extrabold text-primary hover:underline">
                            Back to Application Queue
                        </Link>
                    )}
                </div>
            </StaffLayout>
        )
    }

    const typeLabel = label(request.documentType)
    const stage = request.currentStage
    const isFront = stage === 'SCRUTINY_FRONT'
    const contact = request.formData?.contact ?? {}
    const nominee = request.formData?.nominee

    const lastLog = request.timeline.at(-1)
    const returned = stage === 'CENTRAL_AUDIT' && lastLog?.type === 'SEND_BACK'
    const resubmitted = lastLog?.type === 'RESUBMIT'

    const latestPayment = request.payments.at(-1)
    const receipt = request.attachments.find((a) => a.kind === 'PAYMENT_RECEIPT')
    const amountDiffers = request.expectedFee != null && latestPayment && latestPayment.amount !== request.expectedFee
    const flags = []
    if (latestPayment?.verificationStatus === 'MISMATCH') flags.push('The payment API returned a mismatch.')
    if (latestPayment?.verificationStatus === 'TIMEOUT') flags.push('The payment API timed out.')
    if (latestPayment?.method === 'SONALI_CHALLAN') flags.push('A paper Sonali Bank challan was uploaded.')
    if (request.attachments.some((a) => SUPPORTING_KINDS.includes(a.kind))) {
        flags.push('Supporting documents were attached that the system cannot auto-check.')
    }

    const records = request.records
    const unfinalized = (records ?? []).filter((r) => !r.finalized)

    return (
        <StaffLayout eyebrow="Application Verification Desk" title={`${typeLabel} Application`}>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <Link to={QUEUE_PATH} className="inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline">
                    <ArrowLeft size={15} />
                    Back to Application Queue
                </Link>
                <ApplicationTimeline
                    timeline={request.timeline}
                    title={`${request.applicationNo} · ${typeLabel} · ${request.student.name}`}
                />
            </div>

            {justActed && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BFE7CD] bg-[#EAF8EF] px-4 py-3">
                    <p className="text-sm font-extrabold text-[#257A45]">{successText(justActed.action, justActed.stage)}</p>
                    <Link to={QUEUE_PATH} className="text-sm font-extrabold text-[#257A45] hover:underline">
                        Back to queue
                    </Link>
                </div>
            )}

            {returned && (
                <div className="mt-5 rounded-xl border border-[#F0D9A8] bg-[#FFF8EA] px-4 py-3">
                    <p className="text-xs font-black uppercase tracking-wide text-[#8A6416]">
                        Returned from {STAGE_NAME[lastLog.fromStage] ?? label(lastLog.fromStage)}
                    </p>
                    <p className="mt-1 text-sm text-[#6B4E10]">{lastLog.remark}</p>
                </div>
            )}

            {resubmitted && (
                <div className="mt-5 rounded-xl border border-[#F0D9A8] bg-[#FFF8EA] px-4 py-3">
                    <p className="text-xs font-black uppercase tracking-wide text-[#8A6416]">Resubmitted by the student</p>
                    <p className="mt-1 text-sm text-[#6B4E10]">{lastLog.remark || 'The student did not leave a note.'}</p>
                </div>
            )}

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 items-start">
                <div className="space-y-5">
                    <section className="rounded-2xl border border-[#E2EAF5] bg-white p-5">
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Checks for this stage</p>
                        {isFront ? (
                            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-ink">
                                <li>Online or MFS payment: confirm the automatic check result below.</li>
                                <li>Paper challan: bank seal, scroll number, deposit date, and an amount equal to the expected fee.</li>
                                <li>Attachments: each one is legible and is the document the application requires.</li>
                            </ul>
                        ) : stage === 'CENTRAL_AUDIT' ? (
                            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-ink">
                                <li>Results are finalized for the requested scope.</li>
                                <li>The student is centrally eligible.</li>
                                {request.documentType === 'CERTIFICATE' && <li>The student is eligible for the terminal degree.</li>}
                            </ul>
                        ) : (
                            <p className="mt-3 text-sm text-muted">
                                This application is at {STAGE_NAME[stage] ?? label(stage)}. You can view it but not act on it.
                            </p>
                        )}
                    </section>

                    <StageActionPanel request={request} onAction={handleAction} overrides={PANEL_OVERRIDES[stage] ?? {}} />
                </div>

                <div className="space-y-6">
                    <section>
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Request Details & Summary</p>
                        <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-2 shadow-xs">
                            <div className="flex items-center justify-between border-b border-[#F0F4F9] pb-3">
                                <div>
                                    <p className="text-xs font-bold text-muted uppercase">Application No</p>
                                    <p className="text-base font-black text-ink">{request.applicationNo}</p>
                                </div>
                                <span className="rounded-full border border-[#C8D9F5] bg-[#EEF4FF] px-2.5 py-1 text-xs font-extrabold text-[#2D68C4]">
                                    {label(request.status)}
                                </span>
                            </div>
                            <div className="pt-1 space-y-1.5 text-sm">
                                <p className="flex items-center gap-2 text-ink font-bold">
                                    <User size={15} className="text-muted" />
                                    {request.student.name}
                                </p>
                                <p className="flex items-center gap-2 text-muted">
                                    <Hash size={15} />
                                    {request.student.registrationNo} • {request.student.departmentCode}
                                </p>
                                <p className="flex items-center gap-2 text-muted">
                                    <GraduationCap size={15} />
                                    {request.student.degree || '—'} • Session {request.student.sessionYear}
                                    {request.student.currentSemester && ` • ${request.student.currentSemester}`}
                                </p>
                                <p className="text-muted">{contact.email || '—'} • {contact.phone || '—'}</p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Requested Scope</p>
                        <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-2 text-sm shadow-xs">
                            <Row name="Document" value={typeLabel} />
                            <Row name="Delivery" value={tierLabel(request.serviceTier)} />
                            {request.semesters.length > 0 ? (
                                <Row name="Semesters" value={request.semesters.map((s) => s.name).join(', ')} />
                            ) : (
                                <Row name="Copies" value={request.copies} />
                            )}
                            {request.expectedDeliveryDate && <Row name="Expected delivery" value={formatDate(request.expectedDeliveryDate)} />}
                            <Row name="Submitted" value={formatDate(request.submittedAt)} />
                            {request.formData?.additionalDetails && (
                                <Row name="Additional details" value={request.formData.additionalDetails} />
                            )}
                        </div>
                    </section>

                    {isFront && (
                        <section>
                            <p className="text-xs font-black uppercase tracking-wide text-muted">Payment</p>
                            <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-3 text-sm shadow-xs">
                                <Row name="Expected fee" value={toMoney(request.expectedFee)} />

                                {flags.length > 0 ? (
                                    <div className="rounded-xl border border-[#F0D9A8] bg-[#FFF8EA] px-3 py-2.5">
                                        <p className="text-xs font-black uppercase tracking-wide text-[#8A6416]">Why this needs a manual check</p>
                                        <ul className="mt-1 list-disc pl-4 text-xs leading-5 text-[#6B4E10]">
                                            {flags.map((flag) => <li key={flag}>{flag}</li>)}
                                        </ul>
                                    </div>
                                ) : (
                                    <p className="rounded-lg bg-[#EAF8EF] px-3 py-2 text-xs font-bold text-[#257A45]">
                                        Payment was verified automatically and no extra documents were attached.
                                    </p>
                                )}

                                {amountDiffers && (
                                    <p className="flex items-start gap-2 rounded-lg bg-[#FFF0F0] px-3 py-2 text-xs font-bold text-[#B13A3A]">
                                        <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                                        The recorded amount ({toMoney(latestPayment.amount)}) differs from the expected fee.
                                    </p>
                                )}

                                {[...request.payments].reverse().map((p, index) => (
                                    <div key={p.id} className="rounded-xl border border-[#E2EAF5] p-3 space-y-1.5">
                                        <p className="text-xs font-black uppercase tracking-wide text-muted">
                                            {index === 0 ? 'Latest attempt' : 'Earlier attempt'}
                                        </p>
                                        <Row name="Method" value={METHOD[p.method] ?? label(p.method)} />
                                        <Row name="Amount" value={toMoney(p.amount)} />
                                        <Row name="Check result" value={label(p.verificationStatus)} />
                                        {p.txnId && <Row name="Transaction ID" value={p.txnId} />}
                                        {p.verifiedAt && <Row name="Verified at" value={formatDateTime(p.verifiedAt)} />}
                                        {p.method === 'SONALI_CHALLAN' && (
                                            <>
                                                <Row name="Branch / seal" value={p.challanBranch} />
                                                <Row name="Scroll number" value={p.challanScrollNo} />
                                                <Row name="Deposit date" value={formatDate(p.challanDepositDate)} />
                                            </>
                                        )}
                                    </div>
                                ))}

                                {latestPayment?.method === 'SONALI_CHALLAN' && (
                                    <p className="text-xs leading-5 text-muted">
                                        The slip's own amount is not stored. Open the receipt below and compare it with the expected fee.
                                        {receipt ? '' : ' No receipt was uploaded.'}
                                    </p>
                                )}
                            </div>
                        </section>
                    )}

                    {records && (
                        <section>
                            <p className="text-xs font-black uppercase tracking-wide text-muted">Academic Record</p>
                            <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-3 text-sm shadow-xs">
                                {records.length ? (
                                    <>
                                        {unfinalized.length > 0 ? (
                                            <p className="rounded-lg bg-[#FFF8EA] px-3 py-2 text-xs font-bold text-[#8A6416]">
                                                Results are not finalized for: {unfinalized.map((r) => r.semesterName).join(', ')}.
                                            </p>
                                        ) : (
                                            <p className="rounded-lg bg-[#EAF8EF] px-3 py-2 text-xs font-bold text-[#257A45]">
                                                Results are finalized for all {records.length} semesters in scope.
                                            </p>
                                        )}
                                        {records.map((sem) => (
                                            <details key={sem.semesterId} className="rounded-xl border border-[#E2EAF5]">
                                                <summary className="flex cursor-pointer items-center justify-between gap-3 px-3 py-2.5">
                                                    <span className="font-bold text-ink">{sem.semesterName}</span>
                                                    <span className="flex items-center gap-2 text-xs">
                                                        <span className="font-bold text-muted">
                                                            GPA {sem.gpa == null ? '—' : sem.gpa.toFixed(2)}
                                                        </span>
                                                        <span
                                                            className={`rounded-full border px-2 py-0.5 font-extrabold ${sem.finalized
                                                                ? 'border-[#BFE7CD] bg-[#EAF8EF] text-[#257A45]'
                                                                : 'border-[#F0D9A8] bg-[#FFF8EA] text-[#8A6416]'
                                                                }`}
                                                        >
                                                            {sem.finalized ? 'Finalized' : 'Not finalized'}
                                                        </span>
                                                    </span>
                                                </summary>
                                                {sem.courses.length > 0 && (
                                                    <table className="w-full border-t border-[#F0F4F9] text-xs">
                                                        <tbody className="divide-y divide-[#F0F4F9]">
                                                            {sem.courses.map((c) => (
                                                                <tr key={c.courseCode}>
                                                                    <td className="px-3 py-1.5 font-bold text-ink">{c.courseCode}</td>
                                                                    <td className="px-3 py-1.5 text-muted">{c.courseTitle}</td>
                                                                    <td className="px-3 py-1.5 text-muted">{c.credits}</td>
                                                                    <td className="px-3 py-1.5 font-bold text-ink">{c.grade}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                )}
                                            </details>
                                        ))}
                                    </>
                                ) : (
                                    <p className="text-muted">No result records found for this student.</p>
                                )}
                            </div>
                        </section>
                    )}

                    {nominee && (
                        <section>
                            <p className="text-xs font-black uppercase tracking-wide text-muted">Nominee</p>
                            <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-2 text-sm shadow-xs">
                                <Row name="Name" value={nominee.name} />
                                <Row name="Phone" value={nominee.phone} />
                                <Row name="Email" value={nominee.email} />
                                <Row name="ID document type" value={nominee.idDocumentType} />
                            </div>
                        </section>
                    )}

                    {request.attachments.length > 0 && (
                        <section>
                            <p className="text-xs font-black uppercase tracking-wide text-muted">Submitted Attachments</p>
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {request.attachments.map((file) => (
                                    <div
                                        key={file.id}
                                        className="group flex items-center justify-between rounded-xl border border-[#E2EAF5] bg-white p-3 shadow-2xs transition-all hover:border-primary hover:bg-[#F8FAFC]"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#BFD1EF] bg-[#F3F7FE] text-[#2D68C4]">
                                                <FileText size={16} />
                                            </div>
                                            <div className="truncate">
                                                <p className="truncate text-xs font-bold text-ink" title={file.fileName}>{file.fileName}</p>
                                                <p className="text-[10px] font-medium text-muted uppercase tracking-wider">{file.label}</p>
                                            </div>
                                        </div>
                                        {/* Plain link: the browser sends the HttpOnly cookie, so the authenticated route works. */}
                                        <a
                                            href={`/api/applications/${request.id}/attachments/${file.id}/file`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[#2D68C4] opacity-80 group-hover:opacity-100 hover:underline"
                                        >
                                            <span>View</span>
                                            <ExternalLink size={12} />
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </StaffLayout>
    )
}

function Row({ name, value }) {
    return (
        <div className="flex justify-between gap-4">
            <span className="text-muted">{name}:</span>
            <span className="font-bold text-ink text-right">{value || '—'}</span>
        </div>
    )
}