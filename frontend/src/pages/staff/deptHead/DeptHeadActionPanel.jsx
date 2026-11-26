import { CheckCircle2, CornerUpLeft, PencilLine, XCircle } from 'lucide-react'
import { useState } from 'react'

const actionConfig = {
    approve: {
        label: 'Approve Application',
        header: 'APPROVE APPLICATION',
        description: 'Confirm departmental dues are cleared and forward to the Controller of Examinations Office.',
        icon: CheckCircle2,
        buttonClass: 'bg-[#2D68C4] text-white hover:bg-[#2459A7]',
        confirmButtonClass: 'bg-[#2D68C4] text-white hover:bg-[#2459A7]',
        needsNote: false,
    },
    sendBack: {
        label: 'Send Back',
        header: 'SEND BACK',
        description: 'Return to Application Verification for a basic detail mismatch.',
        icon: CornerUpLeft,
        buttonClass: 'border border-[#D8E0EB] bg-white text-[#526070] hover:bg-[#F7F9FC]',
        confirmButtonClass: 'bg-[#2D68C4] text-white hover:bg-[#2459A7]',
        needsNote: true,
    },
    requestCorrection: {
        label: 'Request Correction',
        header: 'REQUEST CORRECTION',
        description: 'Ask the student to correct or resubmit departmental fee documents.',
        icon: PencilLine,
        buttonClass: 'border border-[#BFD1EF] bg-[#F3F7FE] text-[#2D68C4] hover:bg-[#EAF2FD]',
        confirmButtonClass: 'bg-[#2D68C4] text-white hover:bg-[#2459A7]',
        needsNote: true,
    },
    reject: {
        label: 'Reject Application',
        header: 'REJECT APPLICATION',
        description: 'Reject at Department Review. This ends processing for this request.',
        icon: XCircle,
        buttonClass: 'border border-[#E7BABA] bg-white text-[#B23D3D] hover:bg-[#FFF4F4]',
        confirmButtonClass: 'bg-[#B23D3D] text-white hover:bg-[#9A3232]',
        needsNote: true,
    },
}

const terminalStatusConfig = {
    Approved: { label: 'Approved', className: 'border-[#BFE7CD] bg-[#EAF8EF] text-[#257A45]' },
    Rejected: { label: 'Rejected', className: 'border-[#F3C6C6] bg-[#FFF0F0] text-[#B13A3A]' },
    'Correction Requested': { label: 'Correction Requested', className: 'border-[#C8D9F5] bg-[#EEF4FF] text-[#2D68C4]' },
    'Sent Back': { label: 'Sent Back', className: 'border-[#F0D9A8] bg-[#FFF8EA] text-[#8A6416]' },
}

function resolveTerminalStatus(request) {
    if (!request) return null
    if (terminalStatusConfig[request.deptHeadStatus]) return request.deptHeadStatus
    if (request.returnInfo?.fromStage === 'dept-head' && request.returnInfo?.toStage === 'intake') {
        return 'Sent Back'
    }
    return null
}

export default function DeptHeadActionPanel({ request, onAction }) {
    const [activeAction, setActiveAction] = useState(null)
    const [note, setNote] = useState('')
    const [showConfirmModal, setShowConfirmModal] = useState(false)

    const terminalStatus = terminalStatusConfig[resolveTerminalStatus(request)]

    if (terminalStatus) {
        return (
            <div className="rounded-2xl border border-[#E2EAF5] bg-white p-6">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-muted">Decision Recorded</p>
                <span
                    className={`mt-3 inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-extrabold ${terminalStatus.className}`}
                >
                    {terminalStatus.label}
                </span>
                {request.deptHeadRemarks && (
                    <p className="mt-3 text-sm text-muted leading-6">{request.deptHeadRemarks}</p>
                )}
            </div>
        )
    }

    function beginAction(actionKey) {
        setActiveAction(actionKey)
        setNote('')
        setShowConfirmModal(false)
    }

    function handleInitialSubmit() {
        if (!activeAction) return
        const config = actionConfig[activeAction]
        if (config.needsNote && !note.trim()) return
        setShowConfirmModal(true)
    }

    function submitFinal() {
        if (!activeAction) return
        onAction(activeAction, note.trim())
        setActiveAction(null)
        setNote('')
        setShowConfirmModal(false)
    }

    return (
        <>
            <div className="space-y-3">
                {Object.entries(actionConfig).map(([key, config]) => {
                    const Icon = config.icon
                    const isSelected = activeAction === key
                    return (
                        <div key={key} className="rounded-2xl border border-[#E2EAF5] bg-white p-5">
                            <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-ink">
                                <Icon size={16} />
                                {config.header}
                            </p>
                            <p className="mt-2 text-sm text-muted leading-6">{config.description}</p>

                            {!isSelected ? (
                                <button
                                    type="button"
                                    onClick={() => beginAction(key)}
                                    className={`mt-4 w-full rounded-xl px-4 py-2.5 text-sm font-extrabold transition-colors ${config.buttonClass}`}
                                >
                                    {config.label}
                                </button>
                            ) : (
                                <div className="mt-4 space-y-3 pt-3 border-t border-[#E2EAF5]">
                                    <label className="block text-xs font-bold text-muted">
                                        Remarks / Reason {config.needsNote && <span className="text-red-500 font-bold">*</span>}
                                    </label>
                                    <textarea
                                        value={note}
                                        onChange={(event) => setNote(event.target.value)}
                                        rows={3}
                                        placeholder={config.needsNote ? "Enter required remarks..." : "Enter optional remarks..."}
                                        className="w-full rounded-xl border border-[#DDE6F3] bg-[#F7F9FC] px-4 py-3 text-sm outline-none focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
                                    />
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setActiveAction(null)}
                                            className="w-1/3 rounded-xl border border-[#DDE6F3] bg-white px-3 py-2 text-xs font-bold text-muted"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            disabled={config.needsNote && !note.trim()}
                                            onClick={handleInitialSubmit}
                                            className={`w-2/3 rounded-xl px-3 py-2 text-xs font-extrabold transition-all disabled:opacity-50 ${config.confirmButtonClass}`}
                                        >
                                            Proceed to {config.label}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Confirmation Modal Popup */}
            {showConfirmModal && activeAction && (
                <div className="fixed inset-0 z-50 bg-[#0F2747]/35 p-5 flex items-center justify-center">
                    <div className="w-full max-w-[480px] rounded-2xl bg-white border border-[#DFE7F2] shadow-xl p-5 sm:p-6">
                        <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">
                            Confirm Decision
                        </p>
                        <h3 className="mt-1 text-xl font-black text-ink">{actionConfig[activeAction].label}</h3>
                        <p className="mt-1 text-sm text-muted">Application ID: <span className="font-bold text-ink">{request.id}</span></p>

                        <div className="mt-4 rounded-xl bg-[#F7F9FC] border border-[#E2EAF5] p-3.5">
                            <p className="text-xs font-bold text-muted uppercase tracking-wide">Remarks Note:</p>
                            <p className="mt-1 text-sm font-medium text-ink italic">
                                {note.trim() ? `"${note.trim()}"` : 'No additional remarks provided.'}
                            </p>
                        </div>

                        <p className="mt-4 text-xs font-semibold text-muted leading-5">
                            Are you sure you want to finalize this action? This will update the status and notify relevant parties.
                        </p>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setShowConfirmModal(false)}
                                className="rounded-xl border border-[#DDE6F3] bg-white px-4 py-2.5 text-sm font-bold text-muted hover:bg-[#F7F9FC]"
                            >
                                Back to Edit
                            </button>
                            <button
                                type="button"
                                onClick={submitFinal}
                                className={`rounded-xl px-4 py-2.5 text-sm font-extrabold ${actionConfig[activeAction].confirmButtonClass}`}
                            >
                                Confirm & Submit
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}