import {
    ArrowLeft,
    FileCheck2,
    FileText,
    User,
} from 'lucide-react'

import {
    Link,
    useNavigate,
    useParams,
} from 'react-router-dom'

import { useEffect, useState } from 'react'

import StaffLayout from '../../../layouts/StaffLayout.jsx'
import DocumentGenerationActionPanel from '../../../components/staff/documentGenerator/DocumentGenerationActionPanel.jsx'
import DocumentGenerationStatusBadge from '../../../components/staff/documentGenerator/DocumentGenerationStatusBadge.jsx'
import {
    getDocumentGenerationRequestById,
    updateDocumentGenerationRequest,
} from '../../../services/documentGenerationStore.js'
import RequestActivityLog from '../../../components/staff/RequestActivityLog.jsx'

function InfoItem({ label, value }) {
    return (
        <div>
            <p className="text-[10px] font-black uppercase tracking-[0.08em] text-[#71849A]">
                {label}
            </p>

            <p className="mt-1.5 text-[13px] font-bold text-[#17283D]">
                {value}
            </p>
        </div>
    )
}

export default function DocumentGenerationRequest() {
    const { requestId } = useParams()
    const navigate = useNavigate()

    const [request, setRequest] = useState(null)

    function refresh() {
        setRequest(getDocumentGenerationRequestById(requestId))
    }

    useEffect(() => {
        refresh()
    }, [requestId])

    function goBack() {
        navigate('/staff/document-generation')
    }

    function handleGenerate() {
        navigate(`/staff/document-generation/${requestId}/preview`)
    }

    function handleAction(action, note) {
        updateDocumentGenerationRequest(requestId, action, note)
        refresh()
    }

    if (!request) {
        return (
            <StaffLayout eyebrow="DOCUMENT GENERATION OFFICE" title="Application Not Found">
                <div className="mt-8 rounded-2xl border border-[#DCE5F0] bg-white p-8 text-center">
                    <p className="text-sm text-[#71849A]">The requested application could not be found.</p>
                    <button onClick={goBack} className="mt-4 text-sm font-extrabold text-primary">Back to Applications</button>
                </div>
            </StaffLayout>
        )
    }

    return (
        <StaffLayout
            title="Document Generation"
            eyebrow="DOCUMENT GENERATION OFFICE"
            description="Review the application information before generating the official document."
        >
            <div className="w-full mt-8">

                {/* Back */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={goBack}
                        className="inline-flex items-center gap-2 text-[12px] font-extrabold text-[#2D68C4] hover:text-[#1E55A6]"
                    >
                        <ArrowLeft size={16} />
                        Back to Applications
                    </button>
                    <RequestActivityLog request={request} />
                </div>

                {/* Main Card */}
                <div className="mt-5 rounded-2xl border border-[#DCE5F0] bg-white shadow-[0_3px_14px_rgba(31,71,127,0.05)] overflow-hidden">

                    {/* Header */}
                    <div className="px-6 py-5 border-b border-[#E8EEF5] bg-[#FBFCFE]">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                            <div>
                                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-primary">
                                    APPLICATION DETAILS
                                </p>

                                <div className="flex flex-wrap items-center gap-3 mt-2">
                                    <h2 className="text-[21px] font-black tracking-[-0.02em] text-[#132238]">
                                        {request.id}
                                    </h2>

                                    <DocumentGenerationStatusBadge status={request.genStatus} />

                                    {request.isGenerated && (
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFE8CE] bg-[#EFFAF3] px-3 py-1.5 text-[11px] font-extrabold text-[#168044]">
                                            <FileCheck2 size={13} />
                                            PDF Generated
                                        </span>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="rounded-lg bg-[#EEF5FF] px-3 py-2 text-[11px] font-extrabold text-[#2D68C4]">
                                    {request.document}
                                </span>

                                <span className="rounded-lg bg-[#F4F6F9] px-3 py-2 text-[11px] font-extrabold text-[#536A84]">
                                    {request.deliveryType}
                                </span>
                            </div>

                        </div>
                    </div>

                    {/* Student Information */}
                    <div className="p-6">

                        <div className="flex items-center gap-3 mb-5">

                            <div className="w-9 h-9 rounded-xl bg-[#EEF5FF] text-[#2D68C4] flex items-center justify-center">
                                <User size={17} />
                            </div>

                            <div>
                                <h3 className="text-[15px] font-black text-[#132238]">
                                    Student Information
                                </h3>

                                <p className="text-[11px] text-[#71849A] mt-0.5">
                                    Applicant information associated with this request
                                </p>
                            </div>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">

                            <InfoItem label="Student Name" value={request.studentName} />
                            <InfoItem label="Student ID" value={request.studentId} />
                            <InfoItem label="Department" value={request.department} />
                            <InfoItem label="Program" value={request.program} />
                            <InfoItem label="Email" value={request.email} />
                            <InfoItem label="Phone" value={request.phone} />
                            <InfoItem label="Academic Session" value={request.session} />
                            <InfoItem label="Graduation Year" value={request.graduation} />

                        </div>
                    </div>

                    {/* Request Information */}
                    <div className="px-6 pb-6">

                        <div className="border-t border-[#E8EEF5] pt-6">

                            <div className="flex items-center gap-3 mb-5">

                                <div className="w-9 h-9 rounded-xl bg-[#F2F7FD] text-[#2D68C4] flex items-center justify-center">
                                    <FileText size={17} />
                                </div>

                                <div>
                                    <h3 className="text-[15px] font-black text-[#132238]">
                                        Request Information
                                    </h3>

                                    <p className="text-[11px] text-[#71849A] mt-0.5">
                                        Document and submission details
                                    </p>
                                </div>

                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">

                                <InfoItem label="Request ID" value={request.id} />
                                <InfoItem label="Document Type" value={request.document} />
                                <InfoItem label="Delivery Type" value={request.deliveryType} />
                                <InfoItem label="Submitted" value={request.submitted} />

                            </div>

                            <div className="mt-6 rounded-xl bg-[#F8FAFD] border border-[#E6EDF5] p-4">

                                <p className="text-[10px] font-black uppercase tracking-[0.08em] text-[#71849A]">
                                    Applicant Remarks
                                </p>

                                <p className="mt-2 text-[13px] leading-6 text-[#536A84]">
                                    {request.remarks}
                                </p>

                            </div>

                            {request.genRemarks && (
                                <div className="mt-4 rounded-xl bg-[#F3F7FE] border border-[#BFD1EF] p-4">
                                    <p className="text-[10px] font-black uppercase tracking-[0.08em] text-[#2D68C4]">
                                        Latest Office Remarks
                                    </p>
                                    <p className="mt-2 text-[13px] leading-6 text-[#17283D]">
                                        {request.genRemarks}
                                    </p>
                                </div>
                            )}

                        </div>
                    </div>

                    {/* Actions */}
                    <div className="px-6 py-5 bg-[#FBFCFE] border-t border-[#E8EEF5]">

                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

                            <div>
                                <p className="text-[12px] font-black text-[#132238]">
                                    Available Actions
                                </p>

                                <p className="text-[11px] text-[#71849A] mt-1">
                                    Review the information before taking a workflow action.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">

                                {/* Generate PDF stays separate — it's not an accept/reject decision */}
                                <button
                                    type="button"
                                    onClick={handleGenerate}
                                    disabled={request.isGenerated}
                                    className="h-9 px-3 rounded-lg border border-[#2D68C4] bg-[#2D68C4] text-white inline-flex items-center justify-center gap-1.5 text-[10.5px] font-extrabold hover:bg-[#255BAE] disabled:bg-[#F7F8FA] disabled:border-[#E6EAF0] disabled:text-[#B8BEC8] disabled:cursor-not-allowed"
                                >
                                    <FileCheck2 size={14} />
                                    {request.isGenerated ? 'Generated' : 'Generate PDF'}
                                </button>

                                <DocumentGenerationActionPanel request={request} onAction={handleAction} compact />

                            </div>
                        </div>
                    </div>

                </div>

                {/* Footer */}
                <div className="mt-5">
                    <Link
                        to="/staff/document-generation"
                        className="inline-flex items-center gap-2 text-[11px] font-bold text-[#71849A] hover:text-[#2D68C4]"
                    >
                        <ArrowLeft size={14} />
                        Return to generation queue
                    </Link>
                </div>

            </div>
        </StaffLayout>
    )
}
