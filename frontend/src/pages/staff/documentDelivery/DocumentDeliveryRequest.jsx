import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, GraduationCap, Hash, TriangleAlert, User } from 'lucide-react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import StageActionPanel from '../../../components/staff/StageActionPanel.jsx'
import ApplicationTimeline from '../../../components/staff/ApplicationTimeline.jsx'
import client from '../../../services/api/client.js'
import { formatDate, formatDateTime, label, tierLabel } from '../../../utils/applicationLabels.js'
import { ID_METHODS, idMethodLabel } from '../../../utils/collection.js'

const QUEUE_PATH = '/staff/document-delivery'

const PANEL_OVERRIDES = {
    APPROVE: {
        label: 'Mark as Collected',
        header: 'MARK AS COLLECTED',
        buttonClass: 'bg-[#2D68C4] py-3.5 text-base text-white hover:bg-[#2459A7]',
    },
}

const inputClass =
    'mt-1.5 h-11 w-full rounded-xl border border-[#DDE6F3] bg-white px-3.5 text-sm text-ink outline-none focus:border-primary focus:ring-4 focus:ring-primary/10'

// The panel catches a thrown object shaped like an axios error and shows its message.
const fail = (message) => { throw { response: { data: { message } } } }

export default function DocumentDeliveryRequest() {
    const { requestId } = useParams()

    const [request, setRequest] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [justCollected, setJustCollected] = useState(false)

    const [receiver, setReceiver] = useState('')
    const [idMethod, setIdMethod] = useState('')
    const [surrendered, setSurrendered] = useState('')
    const [idChecked, setIdChecked] = useState(false)

    const load = useCallback(async () => {
        try {
            const { data } = await client.get(`/applications/${requestId}`)
            setRequest(data)
            setReceiver((current) => current || data.student.name)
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
        setJustCollected(false)
        setReceiver('')
        setIdMethod('')
        setSurrendered('')
        setIdChecked(false)
        load()
    }, [load])

    // Throws on failure; the action panel catches it and shows the message.
    async function handleAction(action, remark) {
        if (action !== 'APPROVE') return

        if (receiver.trim().length < 2) fail('Enter the name of the person collecting the document.')
        if (!idMethod) fail('Choose how the receiver’s identity was verified.')
        if (!idChecked) fail('Confirm that you have checked the receiver’s identity.')

        await client.post(`/applications/${requestId}/actions`, {
            type: 'APPROVE',
            remark,
            collection: {
                collectedByName: receiver.trim(),
                idMethod,
                surrenderedDocument: surrendered.trim(),
            },
        })
        setJustCollected(true)
        await load()
    }

    if (loading || !request) {
        return (
            <StaffLayout title={loading ? 'Loading…' : 'Application Not Found'}>
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                    <p className="text-sm text-muted">{loading ? 'Loading…' : error || 'Application not found.'}</p>
                    {!loading && (
                        <Link to={QUEUE_PATH} className="mt-4 inline-block text-sm font-extrabold text-primary hover:underline">
                            Back to queue
                        </Link>
                    )}
                </div>
            </StaffLayout>
        )
    }

    const typeLabel = label(request.documentType)
    const draft = request.generatedDocument
    const trail = request.documentTrail
    const pdfUrl = `/api/applications/${request.id}/document`
    const canCollect = request.allowedActions.includes('APPROVE')
    const collected = request.status === 'COLLECTED'
    const unsigned = canCollect && !trail?.signedAt
    const isOriginalCertificate = request.documentType === 'CERTIFICATE' && request.certificateType === 'ORIGINAL'
    const ready = receiver.trim().length >= 2 && idMethod && idChecked && !unsigned

    return (
        <StaffLayout title={`${typeLabel} Collection`}>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <Link to={QUEUE_PATH} className="inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline">
                    <ArrowLeft size={15} />
                    Back to queue
                </Link>

                <ApplicationTimeline
                    timeline={request.timeline}
                    title={`${request.applicationNo} · ${typeLabel} · ${request.student.name}`}
                />
            </div>

            {justCollected && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BFE7CD] bg-[#EAF8EF] px-4 py-3">
                    <p className="text-sm font-extrabold text-[#257A45]">Recorded as collected. This application is complete.</p>
                    <Link to={QUEUE_PATH} className="text-sm font-extrabold text-[#257A45] hover:underline">Back to queue</Link>
                </div>
            )}

            <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[3fr_2fr]">
                {/* Document preview */}
                <div className="order-1 space-y-3">
                    {draft ? (
                        <iframe
                            title="Document"
                            src={pdfUrl}
                            className="h-[80vh] w-full rounded-2xl border border-[#E2EAF5] bg-white"
                        />
                    ) : (
                        <div className="rounded-2xl border border-[#E2EAF5] bg-white p-8 text-center">
                            <p className="text-sm font-bold text-[#8A6416]">No document on file</p>
                        </div>
                    )}
                </div>

                {/* Details and collection */}
                <div className="order-2 space-y-3 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
                    <div className="rounded-2xl border border-[#E2EAF5] bg-white p-5">
                        <div className="flex items-center justify-between border-b border-[#F0F4F9] pb-3">
                            <div>
                                <p className="text-xs font-bold uppercase text-muted">Application No</p>
                                <p className="text-base font-black text-ink">{request.applicationNo}</p>
                            </div>

                            <span className="rounded-full border border-[#C8D9F5] bg-[#EEF4FF] px-2.5 py-1 text-xs font-extrabold text-[#2D68C4]">
                                {typeLabel}{request.certificateType ? ` · ${label(request.certificateType)}` : ''}
                            </span>
                        </div>

                        <div className="space-y-1.5 pt-3 text-sm">
                            <p className="flex items-center gap-2 font-bold text-ink">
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
                            </p>
                        </div>

                        <div className="mt-4 space-y-1.5 border-t border-[#F0F4F9] pt-3 text-sm">
                            {request.semesters.length > 0 ? (
                                <Row name="Semesters" value={request.semesters.map((s) => s.name).join(', ')} />
                            ) : (
                                <Row name="Copies" value={request.copies} />
                            )}
                            <Row name="Delivery" value={tierLabel(request.serviceTier)} />
                            {draft && <Row name="Document no" value={draft.documentNo} />}
                            {trail && <Row name="Verified by" value={trail.verifiedByName ? `${trail.verifiedByName} · ${formatDateTime(trail.verifiedAt)}` : null} />}
                            {trail && <Row name="Signed by" value={trail.signedByName ? `${trail.signedByName} · ${formatDateTime(trail.signedAt)}` : null} />}
                            {request.expectedDeliveryDate && <Row name="Expected delivery" value={formatDate(request.expectedDeliveryDate)} />}
                        </div>
                    </div>

                    {unsigned && (
                        <div className="flex items-start gap-3 rounded-2xl border border-[#F0D9A8] bg-[#FFF8EA] p-4">
                            <TriangleAlert size={18} className="mt-0.5 shrink-0 text-[#8A6416]" />
                            <p className="text-sm font-bold text-[#8A6416]">
                                This document has not been signed yet, so it cannot be handed over.
                            </p>
                        </div>
                    )}

                    {canCollect && (
                        <div className="space-y-4 rounded-2xl border border-[#E2EAF5] bg-white p-5">
                            <p className="text-sm font-black uppercase tracking-wide text-ink">Handover details</p>

                            <label className="block text-xs font-black uppercase tracking-[0.08em] text-muted">
                                Received by
                                <input
                                    value={receiver}
                                    onChange={(e) => setReceiver(e.target.value)}
                                    maxLength={150}
                                    className={inputClass}
                                    placeholder="Full name of the person collecting"
                                />
                            </label>

                            <label className="block text-xs font-black uppercase tracking-[0.08em] text-muted">
                                Identity checked with
                                <select value={idMethod} onChange={(e) => setIdMethod(e.target.value)} className={inputClass}>
                                    <option value="">Select</option>
                                    {ID_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                                </select>
                            </label>

                            <label className="block text-xs font-black uppercase tracking-[0.08em] text-muted">
                                {isOriginalCertificate ? 'Provisional certificate surrendered' : 'Document surrendered (if any)'}
                                <input
                                    value={surrendered}
                                    onChange={(e) => setSurrendered(e.target.value)}
                                    maxLength={150}
                                    className={inputClass}
                                    placeholder={isOriginalCertificate ? 'Provisional certificate number' : 'e.g. old copy number'}
                                />
                            </label>

                            <label className="flex cursor-pointer items-start gap-3 text-sm font-bold text-ink">
                                <input
                                    type="checkbox"
                                    checked={idChecked}
                                    onChange={(e) => setIdChecked(e.target.checked)}
                                    className="mt-0.5 h-4 w-4"
                                />
                                I have checked the receiver’s identity.
                            </label>
                        </div>
                    )}

                    {canCollect && (
                        <StageActionPanel
                            request={request}
                            onAction={handleAction}
                            overrides={PANEL_OVERRIDES}
                            disabledActions={ready ? [] : ['APPROVE']}
                        />
                    )}

                    {collected && trail && (
                        <div className="rounded-2xl border border-[#BFE7CD] bg-[#EAF8EF] p-5">
                            <p className="flex items-center gap-2 text-sm font-black text-[#257A45]">
                                <CheckCircle2 size={18} />
                                Document collected
                            </p>

                            <div className="mt-3 space-y-1.5 text-sm">
                                <Row name="Collected on" value={formatDateTime(trail.collectedAt)} />
                                <Row name="Received by" value={trail.collectedByName} />
                                <Row name="Identity checked" value={trail.collectedIdMethod ? idMethodLabel(trail.collectedIdMethod) : null} />
                                <Row name="Surrendered" value={trail.surrenderedDocument} />
                                <Row name="Handed over by" value={trail.deliveredByName} />
                            </div>
                        </div>
                    )}

                    {!canCollect && !collected && (
                        <div className="rounded-2xl border border-[#E2EAF5] bg-white p-6">
                            <p className="text-xs font-black uppercase tracking-[0.14em] text-muted">No Action Available</p>
                            <p className="mt-3 text-sm leading-6 text-muted">
                                This application is not ready for collection. Current stage:{' '}
                                <span className="font-bold text-ink">{label(request.currentStage)}</span> · Status:{' '}
                                <span className="font-bold text-ink">{label(request.status)}</span>
                            </p>
                        </div>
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
            <span className="text-right font-bold text-ink">{value || '—'}</span>
        </div>
    )
}
