import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FileText, ExternalLink, User, Hash, GraduationCap } from 'lucide-react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import StageActionPanel from '../../../components/staff/StageActionPanel.jsx'
import ApplicationTimeline from '../../../components/staff/ApplicationTimeline.jsx'
import client from '../../../services/api/client.js'
import { label, tierLabel, formatDate } from '../../../utils/applicationLabels.js'

const ACTION_SUCCESS_LABEL = {
    APPROVE: 'Application approved and forwarded to Central Audit.',
    REJECT: 'Application rejected.',
    EDIT_REQUEST: 'Correction request sent to the student.',
}

export default function DeptHeadRequestDetails() {
    const { requestId } = useParams()
    const navigate = useNavigate()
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
        // Body keys must match what POST /:id/actions reads in workflow.js.
        await client.post(`/applications/${requestId}/actions`, { type: action, remark })
        setJustActed(action)
        await load()   // detail lookup does not depend on stage, so it still works after the app moves on
    }

    if (loading) {
        return (
            <StaffLayout eyebrow="Department Head" title="Loading…">
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                    <p className="text-sm text-muted">Loading application…</p>
                </div>
            </StaffLayout>
        )
    }

    if (!request) {
        return (
            <StaffLayout eyebrow="Department Head" title="Application Not Found">
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                    <p className="text-sm text-muted">{error || 'The requested application could not be found.'}</p>
                </div>
            </StaffLayout>
        )
    }

    const typeLabel = label(request.documentType)
    const backTo = `/staff/dept-head/${typeLabel.toLowerCase().replace(' ', '-')}s`
    const finalizedCount = (request.records ?? []).filter((r) => r.finalized).length
    const lastLog = request.timeline.at(-1)
    const returned = request.currentStage === 'DEPT_HEAD' && lastLog?.type === 'SEND_BACK'

    return (
        <StaffLayout eyebrow="Department Head" title={`${typeLabel} Application`}>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={() => navigate(backTo)}
                    className="inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline"
                >
                    ← Back to {typeLabel} Requests
                </button>
                <ApplicationTimeline
                    timeline={request.timeline}
                    title={`${request.applicationNo} · ${typeLabel} · ${request.student.name}`}
                />
            </div>

            {justActed && (
                <div className="mt-5 rounded-xl border border-[#BFE7CD] bg-[#EAF8EF] px-4 py-3">
                    <p className="text-sm font-extrabold text-[#257A45]">
                        {ACTION_SUCCESS_LABEL[justActed] || 'Action recorded.'}
                    </p>
                </div>
            )}

            {returned && (
                <div className="mt-5 rounded-xl border border-[#F0D9A8] bg-[#FFF8EA] px-4 py-3">
                    <p className="text-xs font-black uppercase tracking-wide text-[#8A6416]">
                        Returned from {label(lastLog.fromStage)}
                    </p>
                    <p className="mt-1 text-sm text-[#6B4E10]">{lastLog.remark}</p>
                </div>
            )}

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 items-start">
                <div>
                    <StageActionPanel
                        request={request}
                        onAction={handleAction}
                        overrides={{
                            APPROVE: {
                                label: 'Approve Application',
                                header: 'APPROVE APPLICATION',
                                description: 'Confirm the student, standing and requested scope are valid, and forward to Central Audit.',
                            },
                            REJECT: { description: 'Reject at Department Review. This ends processing for this request.' },
                        }}
                    />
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
                                    <Hash size={15} className="text-muted" />
                                    {request.student.registrationNo} • {request.student.departmentCode}
                                </p>
                                <p className="flex items-center gap-2 text-muted">
                                    <GraduationCap size={15} className="text-muted" />
                                    {request.student.degree || '—'} • Session {request.student.sessionYear}
                                    {request.student.currentSemester && ` • ${request.student.currentSemester}`}
                                </p>
                            </div>
                        </div>
                    </section>

                    <section>
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Requested Scope</p>
                        <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-2 text-sm shadow-xs">
                            <div className="flex justify-between">
                                <span className="text-muted">Document:</span>
                                <span className="font-bold text-ink">{typeLabel}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted">Delivery:</span>
                                <span className="font-bold text-ink">{tierLabel(request.serviceTier)}</span>
                            </div>
                            {request.semesters.length > 0 ? (
                                <div className="flex justify-between gap-4">
                                    <span className="text-muted">Semesters:</span>
                                    <span className="font-bold text-ink text-right">
                                        {request.semesters.map((s) => s.name).join(', ')}
                                    </span>
                                </div>
                            ) : (
                                <div className="flex justify-between">
                                    <span className="text-muted">Copies:</span>
                                    <span className="font-bold text-ink">{request.copies}</span>
                                </div>
                            )}
                            {request.expectedDeliveryDate && (
                                <div className="flex justify-between">
                                    <span className="text-muted">Expected delivery:</span>
                                    <span className="font-bold text-ink">{formatDate(request.expectedDeliveryDate)}</span>
                                </div>
                            )}
                            <div className="flex justify-between border-t border-[#F0F4F9] pt-2">
                                <span className="text-muted">Submitted:</span>
                                <span className="font-bold text-ink">{formatDate(request.submittedAt)}</span>
                            </div>
                        </div>
                    </section>

                    <section>
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Academic Record</p>
                        <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-3 text-sm shadow-xs">
                            {request.records?.length ? (
                                <>
                                    {request.documentType === 'CERTIFICATE' && (
                                        <p className="rounded-lg bg-[#F3F7FE] px-3 py-2 text-xs font-bold text-[#2D68C4]">
                                            {finalizedCount} of {request.records.length} semesters have finalized results
                                        </p>
                                    )}
                                    {request.records.map((sem) => (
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
                                                <p className="truncate text-xs font-bold text-ink" title={file.fileName}>
                                                    {file.fileName}
                                                </p>
                                                <p className="text-[10px] font-medium text-muted uppercase tracking-wider">
                                                    {file.label || label(file.kind)}
                                                </p>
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