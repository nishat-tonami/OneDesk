import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { FileText, ExternalLink, User, Hash, GraduationCap, CheckCircle2, XCircle } from 'lucide-react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import DeptHeadActionPanel from './DeptHeadActionPanel.jsx'
import RequestActivityLog from '../../../components/staff/RequestActivityLog.jsx'
import { getDeptHeadRequestById, updateDeptHeadRequest } from '../../../services/deptHeadRequestStore.js'

const ACTION_SUCCESS_LABEL = {
    approve: 'Application approved and forwarded to the Controller of Examinations Office.',
    reject: 'Application rejected.',
    sendBack: 'Application sent back to Application Verification.',
    requestCorrection: 'Correction request sent to the student.',
}

export default function DeptHeadRequestDetails() {
    const { requestId } = useParams()
    const navigate = useNavigate()
    const [request, setRequest] = useState(null)
    const [justActed, setJustActed] = useState(null)

    function refresh() {
        setRequest(getDeptHeadRequestById(requestId))
    }

    useEffect(() => {
        refresh()
        setJustActed(null)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [requestId])

    function handleAction(action, note) {
        updateDeptHeadRequest(requestId, action, note)
        setJustActed(action)
        refresh()
    }

    if (!request) {
        return (
            <StaffLayout eyebrow="Department Head" title="Application Not Found">
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                    <p className="text-sm text-muted">The requested application could not be found.</p>
                </div>
            </StaffLayout>
        )
    }

    const data = request.applicationData || {}
    const backTo = `/staff/dept-head/${request.documentType.toLowerCase().replace(' ', '-')}s`

    return (
        <StaffLayout eyebrow="Department Head" title={`${request.documentType} Application`}>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <button
                    type="button"
                    onClick={() => navigate(backTo)}
                    className="inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline"
                >
                    ← Back to {request.documentType} Requests
                </button>
                <RequestActivityLog request={request} />
            </div>
            {justActed && (
                <div className="mt-5 rounded-xl border border-[#BFE7CD] bg-[#EAF8EF] px-4 py-3">
                    <p className="text-sm font-extrabold text-[#257A45]">
                        {ACTION_SUCCESS_LABEL[justActed] || 'Action recorded.'}
                    </p>
                </div>
            )}
            
            {request.returnInfo?.toStage === 'dept-head' && !request.returnInfo?.resolved && (
                <div className="mt-5 rounded-xl border border-[#F0D9A8] bg-[#FFF8EA] px-4 py-3">
                    <p className="text-xs font-black uppercase tracking-wide text-[#8A6416]">
                        Returned from {request.returnInfo.fromStage}
                    </p>
                    <p className="mt-1 text-sm text-[#6B4E10]">{request.returnInfo.reason}</p>
                </div>
            )}

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-8 items-start">
                {/* 60% Column: Action Panel */}
                <div>
                    <DeptHeadActionPanel request={request} onAction={handleAction} />
                </div>

                {/* 40% Column: Details & Verification */}
                <div className="space-y-6">
                    {/* Summary Card */}
                    <section>
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Request Details & Summary</p>
                        <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-2 shadow-xs">
                            <div className="flex items-center justify-between border-b border-[#F0F4F9] pb-3">
                                <div>
                                    <p className="text-xs font-bold text-muted uppercase">Application ID</p>
                                    <p className="text-base font-black text-ink">{request.id}</p>
                                </div>
                                <span className="rounded-full border border-[#C8D9F5] bg-[#EEF4FF] px-2.5 py-1 text-xs font-extrabold text-[#2D68C4]">
                                    {request.deptHeadStatus || 'Pending'}
                                </span>
                            </div>
                            <div className="pt-1 space-y-1.5 text-sm">
                                <p className="flex items-center gap-2 text-ink font-bold">
                                    <User size={15} className="text-muted" />
                                    {request.studentName}
                                </p>
                                <p className="flex items-center gap-2 text-muted">
                                    <Hash size={15} className="text-muted" />
                                    {request.studentId} • {request.departmentCode}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Form-Based Verification Checklist */}
                    <section>
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Verification Checklist</p>
                        <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-3 shadow-xs">
                            {request.documentType === 'Grade Sheet' ? (
                                <>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted font-medium">Application Fee:</span>
                                        <span className="font-bold text-[#257A45]">৳30 Paid (Online)</span>
                                    </div>
                                    <div className="flex justify-between text-sm border-t border-[#F0F4F9] pt-2">
                                        <span className="text-muted font-medium">Clearance Check:</span>
                                        <span className="font-bold text-muted">Not Required</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted font-medium">Processing Fee:</span>
                                        <span className="font-bold text-[#257A45]">Paid (Online)</span>
                                    </div>
                                    <div className="flex justify-between text-sm border-t border-[#F0F4F9] pt-2">
                                        <span className="text-muted font-medium">Institutional Clearance:</span>
                                        <span className="font-bold text-[#257A45]">No Active Holds</span>
                                    </div>
                                </>
                            )}

                            <div className="flex items-center justify-between text-sm pt-2 border-t border-[#F0F4F9]">
                                <span className="text-muted font-medium">Academic Eligibility</span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2D68C4]">
                                    <GraduationCap size={14} /> Degree Verified
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Academic Information */}
                    <section>
                        <p className="text-xs font-black uppercase tracking-wide text-muted">Academic Details</p>
                        <div className="mt-2 rounded-2xl border border-[#E2EAF5] bg-white p-5 space-y-2 text-sm shadow-xs">
                            <div className="flex justify-between">
                                <span className="text-muted">Registration No:</span>
                                <span className="font-bold text-ink">{data.registrationNumber || request.studentId}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted">Department:</span>
                                <span className="font-bold text-ink">{data.departmentCode || request.departmentCode}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted">Session:</span>
                                <span className="font-bold text-ink">{data.session || '—'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted">Degree / Exam:</span>
                                <span className="font-bold text-ink">{data.degree || 'B.Sc (Engineering)'}</span>
                            </div>
                            <div className="flex justify-between border-t border-[#F0F4F9] pt-2">
                                <span className="text-muted">Exam Status:</span>
                                <span className="inline-flex items-center gap-1.5 font-bold text-[#257A45]">
                                    <CheckCircle2 size={14} />
                                    {data.examStatus || 'Passed / Completed'}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Attachments */}
                    {data.attachments && (
                        <section>
                            <p className="text-xs font-black uppercase tracking-wide text-muted">Submitted Attachments</p>
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {Object.entries(data.attachments).map(([key, filename]) => (
                                    <div
                                        key={key}
                                        className="group flex items-center justify-between rounded-xl border border-[#E2EAF5] bg-white p-3 shadow-2xs transition-all hover:border-primary hover:bg-[#F8FAFC]"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#BFD1EF] bg-[#F3F7FE] text-[#2D68C4]">
                                                <FileText size={16} />
                                            </div>
                                            <div className="truncate">
                                                <p className="truncate text-xs font-bold text-ink" title={filename}>
                                                    {filename}
                                                </p>
                                                <p className="text-[10px] font-medium text-muted uppercase tracking-wider">{key}</p>
                                            </div>
                                        </div>
                                        <Link
                                            to="#"
                                            className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[#2D68C4] opacity-80 group-hover:opacity-100 hover:underline"
                                        >
                                            <span>View</span>
                                            <ExternalLink size={12} />
                                        </Link>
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