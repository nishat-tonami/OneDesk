import {
    ArrowLeft,
    CheckCircle2,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'

import StaffLayout from '../../../layouts/StaffLayout.jsx'

import DocumentDeliveryActionPanel from '../../../components/staff/documentDelivery/DocumentDeliveryActionPanel.jsx'
import DocumentDeliveryStatusBadge from '../../../components/staff/documentDelivery/DocumentDeliveryStatusBadge.jsx'

import {
    getDocumentDeliveryRequestById,
    performDocumentDeliveryAction,
} from '../../../services/documentDeliveryStore.js'

import RequestActivityLog from '../../../components/staff/RequestActivityLog.jsx'

function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-[11px] font-black uppercase tracking-[0.1em] text-muted">
                {label}
            </p>

            <p className="mt-1 text-sm font-bold text-ink break-words">
                {value || '—'}
            </p>
        </div>
    )
}

function formatDateTime(iso) {
    if (!iso) return '—'

    return new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

export default function DocumentDeliveryRequest() {
    const { requestId } = useParams()
    const navigate = useNavigate()

    const [request, setRequest] = useState(null)

    function refresh() {
        setRequest(
            getDocumentDeliveryRequestById(requestId),
        )
    }

    useEffect(() => {
        refresh()
    }, [requestId])

    if (!request) {
        return (
            <StaffLayout
                eyebrow="Delivery & Collection Office"
                title="Document Not Found"
            >
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                    <p className="text-sm text-muted">
                        This request isn't ready for collection or doesn't
                        exist.
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            navigate('/staff/document-delivery')
                        }
                        className="mt-4 text-sm font-extrabold text-primary"
                    >
                        Back to Queue
                    </button>
                </div>
            </StaffLayout>
        )
    }

    function handleAction(action, note) {
        performDocumentDeliveryAction(
            request.id,
            action,
            note,
        )

        refresh()
    }

    return (
        <StaffLayout
            eyebrow="Delivery & Collection Office"
            title="Document Collection"
            description="Confirm final handover of the authorized document to the student."
        >
            {/* Top navigation */}
            <div className="mt-8 w-full">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        to="/staff/document-delivery"
                        className="inline-flex items-center gap-2 text-[12px] font-extrabold text-[#2D68C4] hover:text-[#1E55A6]"
                    >
                        <ArrowLeft size={16} />
                        Back to Queue
                    </Link>

                    <div className="flex flex-wrap items-center gap-2">
                        <RequestActivityLog
                            request={request}
                        />

                        <DocumentDeliveryStatusBadge
                            status={request.deliveryStatus}
                        />
                    </div>
                </div>

                {/* Main request card */}
                <div className="mt-5 overflow-hidden rounded-2xl border border-[#DCE5F0] bg-white shadow-[0_3px_14px_rgba(31,71,127,0.05)]">

                    {/* Header */}
                    <div className="border-b border-[#E8EEF5] bg-[#FBFCFE] px-6 py-5">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-primary">
                                    COLLECTION REQUEST
                                </p>

                                <div className="mt-2 flex flex-wrap items-center gap-3">
                                    <h2 className="text-[21px] font-black tracking-[-0.02em] text-[#132238]">
                                        {request.id}
                                    </h2>

                                    {request.deliveryStatus ===
                                        'Ready for Collection' && (
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F4D88E] bg-[#FFF4D8] px-3 py-1.5 text-[11px] font-extrabold text-[#996600]">
                                                Ready for Collection
                                            </span>
                                        )}

                                    {request.deliveryStatus ===
                                        'Collected' && (
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFE7CD] bg-[#EAF8EF] px-3 py-1.5 text-[11px] font-extrabold text-[#257A45]">
                                                <CheckCircle2 size={13} />
                                                Collected
                                            </span>
                                        )}

                                    {request.deliveryStatus ===
                                        'Sent Back' && (
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE2E9] bg-[#F2F4F8] px-3 py-1.5 text-[11px] font-extrabold text-[#5D6673]">
                                                Sent Back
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

                    {/* Student information */}
                    <div className="grid gap-6 p-6 lg:grid-cols-2">
                        <div>
                            <h3 className="text-[14px] font-black text-[#132238]">
                                Student Information
                            </h3>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <DetailItem
                                    label="Student Name"
                                    value={request.studentName}
                                />

                                <DetailItem
                                    label="Student ID"
                                    value={request.studentId}
                                />

                                <DetailItem
                                    label="Document"
                                    value={request.document}
                                />

                                <DetailItem
                                    label="Delivery Type"
                                    value={request.deliveryType}
                                />
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[14px] font-black text-[#132238]">
                                Collection Information
                            </h3>

                            <div className="mt-5 grid gap-5 sm:grid-cols-2">
                                <DetailItem
                                    label="Ready Since"
                                    value={formatDateTime(
                                        request.readyForCollectionAt,
                                    )}
                                />

                                <DetailItem
                                    label="Verified"
                                    value={
                                        request.verifyStatus ===
                                            'Completed'
                                            ? 'Approved'
                                            : request.verifyStatus
                                    }
                                />

                                <DetailItem
                                    label="Authorized"
                                    value={
                                        request.signingStatus ===
                                            'Signed'
                                            ? 'Approved'
                                            : request.signingStatus
                                    }
                                />

                                <DetailItem
                                    label="Authorized By"
                                    value={request.signedBy}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Authorization record */}
                    <div className="border-t border-[#E8EEF5] px-6 py-5">
                        <h3 className="text-[14px] font-black text-[#132238]">
                            Authorization Record
                        </h3>

                        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                            <DetailItem
                                label="Verified"
                                value={
                                    request.verifyStatus ===
                                        'Completed'
                                        ? 'Approved'
                                        : request.verifyStatus
                                }
                            />

                            <DetailItem
                                label="Authorized"
                                value={
                                    request.signingStatus ===
                                        'Signed'
                                        ? 'Approved'
                                        : request.signingStatus
                                }
                            />

                            <DetailItem
                                label="Authorized By"
                                value={request.signedBy}
                            />

                            <DetailItem
                                label="Authorized At"
                                value={formatDateTime(
                                    request.signedAt,
                                )}
                            />
                        </div>
                    </div>

                    {/* Collection section */}
                    <div className="border-t border-[#E8EEF5] bg-[#FBFCFE] px-6 py-5">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <p className="text-[12px] font-black text-[#132238]">
                                    Final Collection
                                </p>

                                <p className="mt-1 max-w-[650px] text-[11px] leading-5 text-[#71849A]">
                                    Confirm that the authorized document has
                                    been handed over to the student or an
                                    authorized recipient. If there is an issue
                                    preventing release, send the document back
                                    with a clear remark.
                                </p>
                            </div>

                            <DocumentDeliveryActionPanel
                                request={request}
                                onAction={handleAction}
                            />
                        </div>
                    </div>

                    {/* Collected result */}
                    {request.deliveryStatus === 'Collected' && (
                        <div className="border-t border-[#BFE7CD] bg-[#EAF8EF] px-6 py-5">
                            <div className="flex items-start gap-3">
                                <CheckCircle2
                                    size={20}
                                    className="mt-0.5 text-[#257A45]"
                                />

                                <div>
                                    <p className="text-[13px] font-black text-[#257A45]">
                                        Document collected successfully
                                    </p>

                                    <p className="mt-1 text-[11px] leading-5 text-[#3C6B4D]">
                                        The final handover has been recorded
                                        and the document is now considered
                                        collected.
                                    </p>

                                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                                        <DetailItem
                                            label="Collected On"
                                            value={formatDateTime(
                                                request.collectedAt,
                                            )}
                                        />

                                        <DetailItem
                                            label="Collected By"
                                            value={request.collectedBy}
                                        />

                                        <DetailItem
                                            label="Collection Note"
                                            value={
                                                request.collectionRemarks ||
                                                'No collection note recorded.'
                                            }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Sent back result */}
                    {request.deliveryStatus === 'Sent Back' && (
                        <div className="border-t border-[#DDE2E9] bg-[#F2F4F8] px-6 py-5">
                            <div>
                                <p className="text-[13px] font-black text-[#5D6673]">
                                    Document sent back
                                </p>

                                <p className="mt-1 text-[11px] leading-5 text-[#71849A]">
                                    The document has been returned to the
                                    previous authorization stage for review.
                                </p>

                                {request.collectionRemarks && (
                                    <p className="mt-2 text-[11px] font-bold text-[#5D6673]">
                                        Remark: {request.collectionRemarks}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </StaffLayout>
    )
}