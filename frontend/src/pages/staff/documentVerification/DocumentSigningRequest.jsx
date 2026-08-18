import {
    ArrowLeft,
    CheckCircle2,
    FileCheck2,
    FileText,
    ShieldCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import StaffLayout from '../../../layouts/StaffLayout.jsx'

import DocumentSigningActionPanel from '../../../components/staff/documentVerification/DocumentSigningActionPanel.jsx'
import DocumentSigningConfirmModal from '../../../components/staff/documentVerification/DocumentSigningConfirmModal.jsx'
import RequestActivityLog from '../../../components/staff/RequestActivityLog.jsx'

import {
    getDocumentSigningRequestById,
    performDocumentSigningAction,
} from '../../../services/documentSigningStore.js'

function InfoItem({ label, value }) {
    return (
        <div>
            <p className="text-[10px] font-black uppercase tracking-[0.08em] text-[#71849A]">
                {label}
            </p>

            <p className="mt-1 text-[13px] font-bold text-[#17283D]">
                {value || '—'}
            </p>
        </div>
    )
}

function formatDate(value) {
    if (!value) return '—'

    return new Date(value).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

export default function DocumentSigningRequest() {
    const { requestId } = useParams()
    const navigate = useNavigate()

    const [request, setRequest] = useState(null)
    const [confirmRequest, setConfirmRequest] = useState(null)

    function refresh() {
        setRequest(
            getDocumentSigningRequestById(requestId),
        )
    }

    useEffect(() => {
        refresh()
    }, [requestId])

    function handleAction(action, note) {
        /*
         * Sign & Approve requires explicit confirmation.
         */
        if (action === 'signApprove') {
            setConfirmRequest(request)
            return
        }

        performDocumentSigningAction(
            requestId,
            action,
            note,
        )

        refresh()
    }

    function handleConfirmSigning() {
        if (!confirmRequest) return

        performDocumentSigningAction(
            confirmRequest.id,
            'signApprove',
            '',
        )
        setConfirmRequest(null)
        refresh()
    }

    if (!request) {
        return (
            <StaffLayout
                eyebrow="DOCUMENT AUTHORIZATION OFFICE"
                title="Request Not Found"
                description="The requested document could not be found."
            >
                <div className="mt-8 rounded-2xl border border-[#DCE5F0] bg-white p-8 text-center">
                    <p className="text-sm text-[#71849A]">
                        The requested document could not be found.
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            navigate('/staff/document-signing')
                        }
                        className="mt-4 text-sm font-extrabold text-primary"
                    >
                        Back to Signing Queue
                    </button>
                </div>
            </StaffLayout>
        )
    }

    return (
        <StaffLayout
            eyebrow="DOCUMENT AUTHORIZATION OFFICE"
            title="Document Authorization"
            description="Review the verified document and authorize it for release."
        >
            <div className="mt-8 w-full">

                {/* Top Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                        type="button"
                        onClick={() =>
                            navigate('/staff/document-signing')
                        }
                        className="inline-flex items-center gap-2 text-[12px] font-extrabold text-[#2D68C4] hover:text-[#1E55A6]"
                    >
                        <ArrowLeft size={16} />
                        Back to Signing Queue
                    </button>

                    <RequestActivityLog request={request} />
                </div>

                {/* Request Card */}
                <div className="mt-5 overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white shadow-[0_3px_14px_rgba(31,71,127,0.05)]">

                    {/* Header */}
                    <div className="border-b border-[#E8EEF5] bg-[#FBFCFE] px-6 py-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

                            <div>
                                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-primary">
                                    AUTHORIZATION REQUEST
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-3">
                                    <h2 className="text-[21px] font-black tracking-[-0.02em] text-[#132238]">
                                        {request.id}
                                    </h2>

                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C8D9F5] bg-[#EEF4FF] px-3 py-1.5 text-[11px] font-extrabold text-[#2D68C4]">
                                        <ShieldCheck size={13} />
                                        Verified
                                    </span>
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

                    {/* Information */}
                    <div className="grid gap-6 p-6 lg:grid-cols-2">

                        {/* Student Information */}
                        <div>
                            <div className="flex items-center gap-2">
                                <FileText
                                    size={17}
                                    className="text-[#2D68C4]"
                                />

                                <h3 className="text-[14px] font-black text-[#132238]">
                                    Student Information
                                </h3>
                            </div>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <InfoItem
                                    label="Student Name"
                                    value={request.studentName}
                                />

                                <InfoItem
                                    label="Student ID"
                                    value={request.studentId}
                                />

                                <InfoItem
                                    label="Document"
                                    value={request.document}
                                />

                                <InfoItem
                                    label="Delivery Type"
                                    value={request.deliveryType}
                                />
                            </div>
                        </div>

                        {/* Verification Record */}
                        <div>
                            <div className="flex items-center gap-2">
                                <FileCheck2
                                    size={17}
                                    className="text-[#257A45]"
                                />

                                <h3 className="text-[14px] font-black text-[#132238]">
                                    Verification Record
                                </h3>
                            </div>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <InfoItem
                                    label="Verified Status"
                                    value="Approved"
                                />

                                <InfoItem
                                    label="Generated"
                                    value={formatDate(
                                        request.generatedAt,
                                    )}
                                />

                                <InfoItem
                                    label="Generated By"
                                    value={request.generatedBy}
                                />

                                <InfoItem
                                    label="Verification Remarks"
                                    value={
                                        request.verifyRemarks ||
                                        'No remarks recorded.'
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {/* Final Authorization */}
                    <div className="border-t border-[#E8EEF5] bg-[#FBFCFE] px-6 py-5">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                            <div>
                                <p className="text-[12px] font-black text-[#132238]">
                                    Final Authorization
                                </p>

                                <p className="mt-1 max-w-[650px] text-[11px] leading-5 text-[#71849A]">
                                    The document has already passed document
                                    verification. Signing authorizes the
                                    verified document to proceed to the
                                    collection stage.
                                </p>
                            </div>

                            <DocumentSigningActionPanel
                                request={request}
                                onAction={handleAction}
                            />
                        </div>
                    </div>

                    {/* Signed Result */}
                    {request.signingStatus === 'Signed' && (
                        <div className="border-t border-[#BFE7CD] bg-[#EAF8EF] px-6 py-5">
                            <div className="flex items-start gap-3">
                                <CheckCircle2
                                    size={20}
                                    className="mt-0.5 text-[#257A45]"
                                />

                                <div>
                                    <p className="text-[13px] font-black text-[#257A45]">
                                        Document authorized successfully
                                    </p>

                                    <p className="mt-1 text-[11px] leading-5 text-[#3C6B4D]">
                                        This document is now ready for collection
                                        and can be handed over to the delivery
                                        counter or collection office.
                                    </p>

                                    <p className="mt-2 text-[10px] font-bold text-[#548162]">
                                        Authorized:{' '}
                                        {formatDate(request.signedAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Sign & Approve Confirmation */}
            <DocumentSigningConfirmModal
                request={confirmRequest}
                onCancel={() => setConfirmRequest(null)}
                onConfirm={handleConfirmSigning}
            />
        </StaffLayout>
    )
}