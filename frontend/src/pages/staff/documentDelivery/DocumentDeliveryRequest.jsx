import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import DocumentDeliveryActionPanel from '../../../components/staff/documentDelivery/DocumentDeliveryActionPanel.jsx'
import DocumentDeliveryStatusBadge from '../../../components/staff/documentDelivery/DocumentDeliveryStatusBadge.jsx'
import {
    getDocumentDeliveryRequestById,
    performDocumentDeliveryAction,
} from '../../../services/documentDeliveryStore.js'

function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-[11px] font-black uppercase tracking-[0.1em] text-muted">{label}</p>
            <p className="mt-1 text-sm font-bold text-ink break-words">{value || '—'}</p>
        </div>
    )
}

function formatDateTime(iso) {
    if (!iso) return '—'
    return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function DocumentDeliveryRequest() {
    const { requestId } = useParams()
    const navigate = useNavigate()
    const [request, setRequest] = useState(null)

    function refresh() {
        setRequest(getDocumentDeliveryRequestById(requestId))
    }

    useEffect(() => {
        refresh()
    }, [requestId])

    if (!request) {
        return (
            <StaffLayout eyebrow="Delivery & Collection Office" title="Document Not Found">
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                    <p className="text-sm text-muted">This request isn't ready for collection or doesn't exist.</p>
                    <button onClick={() => navigate('/staff/document-delivery')} className="mt-4 text-sm font-extrabold text-primary">Back to Queue</button>
                </div>
            </StaffLayout>
        )
    }

    function handleAction(action, note) {
        performDocumentDeliveryAction(request.id, action, note)
        refresh()
    }

    return (
        <StaffLayout
            eyebrow="Delivery & Collection Office"
            title="Document Collection"
            description="Confirm final handover of the authorized document to the student."
        >
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link to="/staff/document-delivery" className="inline-flex items-center gap-2 text-sm font-extrabold text-primary">
                    <ArrowLeft size={17} />
                    Back to Queue
                </Link>
                <DocumentDeliveryStatusBadge status={request.deliveryStatus} />
            </div>

            <section className="mt-5 rounded-2xl border border-[#D7E3F3] bg-[#F7FAFF] p-5 sm:p-6">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">{request.id}</p>
                <h2 className="mt-2 text-xl font-black text-ink">{request.studentName}</h2>
                <p className="mt-1 text-sm text-muted">{request.studentId}</p>

                <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-5">
                    <DetailItem label="Document" value={request.document} />
                    <DetailItem label="Delivery Type" value={request.deliveryType} />
                    <DetailItem label="Ready Since" value={formatDateTime(request.readyForCollectionAt)} />
                    <DetailItem label="Verified" value={request.verifyStatus === 'Completed' ? 'Approved' : request.verifyStatus} />
                </div>
            </section>

            <section className="mt-5 rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6">
                <h2 className="text-lg font-black text-ink">Authorization Record</h2>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-8 gap-y-5">
                    <DetailItem label="Verified" value={request.verifyStatus === 'Completed' ? 'Approved' : request.verifyStatus} />
                    <DetailItem label="Authorized" value={request.signingStatus === 'Signed' ? 'Approved' : request.signingStatus} />
                    <DetailItem label="Authorized By" value={request.signedBy} />
                    <DetailItem label="Authorized At" value={formatDateTime(request.signedAt)} />
                </div>
            </section>

            <section className="mt-5 rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6">
                <h2 className="text-lg font-black text-ink">Collection Record</h2>

                {request.deliveryStatus === 'Collected' ? (
                    <div className="mt-5 rounded-xl border border-[#BFE7CD] bg-[#EAF8EF] p-5">
                        <p className="inline-flex items-center gap-2 text-sm font-extrabold text-[#257A45]">
                            <CheckCircle2 size={17} />
                            Collected
                        </p>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-5">
                            <DetailItem label="Collected On" value={formatDateTime(request.collectedAt)} />
                            <DetailItem label="Collected By" value={request.collectedBy} />
                            <DetailItem label="Collection Note" value={request.collectionRemarks || '—'} />
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <DetailItem label="Status" value="Ready for Collection" />
                            <DetailItem label="Ready Since" value={formatDateTime(request.readyForCollectionAt)} />
                        </div>

                        <div className="mt-5 rounded-xl border border-[#DDE6F3] bg-[#FAFCFF] p-4">
                            <p className="text-sm font-extrabold text-ink">Final Handover</p>
                            <p className="mt-1 text-xs text-muted">Confirm that the document has been handed over to the student or authorized recipient.</p>
                            <DocumentDeliveryActionPanel request={request} onAction={handleAction} />
                        </div>
                    </>
                )}
            </section>
        </StaffLayout>
    )
}