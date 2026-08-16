import { useState } from 'react'
import { PackageCheck } from 'lucide-react'

export default function DocumentDeliveryActionPanel({ request, onAction, compact = false }) {
    const [modalOpen, setModalOpen] = useState(false)
    const [note, setNote] = useState('')

    if (request.deliveryStatus === 'Collected') {
        return (
            <span
                className={`inline-flex items-center whitespace-nowrap rounded-full border font-extrabold border-[#BFE7CD] bg-[#EAF8EF] text-[#257A45] ${compact ? 'px-2 py-1 text-[10px]' : 'px-3 py-1.5 text-xs'
                    }`}
            >
                Collected
            </span>
        )
    }

    const now = new Date()
    const collectionDate = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    const collectionTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

    function confirmCollected() {
        onAction('markCollected', note.trim())
        setModalOpen(false)
        setNote('')
    }

    return (
        <>
            <button
                type="button"
                onClick={() => setModalOpen(true)}
                className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap font-extrabold transition-colors bg-[#2D68C4] text-white hover:bg-[#2459A7] ${compact ? 'gap-1 rounded-lg px-2.5 py-1.5 text-[10px]' : 'gap-2 rounded-xl px-4 py-2.5 text-xs mt-5'
                    }`}
            >
                <PackageCheck size={compact ? 12 : 15} />
                Mark as Collected
            </button>

            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-[#0F2747]/35 p-5 flex items-center justify-center">
                    <div className="w-full max-w-[480px] rounded-2xl bg-white border border-[#DFE7F2] shadow-xl p-5 sm:p-6">
                        <p className="text-xs font-black uppercase tracking-[0.14em] text-primary">Mark Document as Collected</p>
                        <h3 className="mt-2 text-xl font-black text-ink">{request.id}</h3>

                        <div className="mt-4 space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted font-bold">Student</span>
                                <span className="text-ink font-bold">{request.studentName}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted font-bold">Document</span>
                                <span className="text-ink font-bold">{request.document}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted font-bold">Collection Date</span>
                                <span className="text-ink font-bold">{collectionDate}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-muted font-bold">Collection Time</span>
                                <span className="text-ink font-bold">{collectionTime}</span>
                            </div>
                        </div>

                        <p className="mt-4 text-xs font-black uppercase tracking-[0.1em] text-muted">Collection Note (optional)</p>
                        <textarea
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            rows={3}
                            placeholder="e.g. Collected from university counter."
                            className="mt-2 w-full rounded-xl border border-[#DDE6F3] bg-white px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />

                        <div className="mt-5 flex justify-end gap-2">
                            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-[#DDE6F3] bg-white px-4 py-2.5 text-sm font-bold text-muted">
                                Cancel
                            </button>
                            <button type="button" onClick={confirmCollected} className="rounded-xl bg-[#2D68C4] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-[#2459A7]">
                                Mark as Collected
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}