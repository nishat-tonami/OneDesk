import { CheckCircle2, PencilLine, ReceiptText, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { canCurrentOfficerAct, getClearanceOfficeSummary } from '../../../services/clearanceRequestStore.js'
import ClearanceStatusBadge from './ClearanceStatusBadge.jsx'

export default function ClearanceActionPanel({ request, onAction, compact = false }) {
  const [mode, setMode] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const summary = useMemo(() => getClearanceOfficeSummary(request), [request])
  const unit = summary.unit
  const permission = canCurrentOfficerAct(request)

  if (!unit) return null

  if (!permission.allowed) {
    return (
      <div className={compact ? 'flex items-center gap-2' : 'rounded-2xl border border-[#E2E9F2] bg-[#F8FAFD] p-4'}>
        <ClearanceStatusBadge status={unit.status} />
        {!compact && permission.reason && (
          <p className="mt-2 text-xs leading-5 text-muted">{permission.reason}</p>
        )}
      </div>
    )
  }

  function openModal(nextMode) {
    setMode(nextMode)
    setNote(nextMode === 'due' ? unit.dueReason || '' : '')
    setError('')
  }

  function closeModal() {
    setMode('')
    setNote('')
    setError('')
  }

  function submit(action) {
    const result = onAction?.(request.id, action, note)
    if (result?.success === false) {
      setError(result.message || 'Unable to update clearance.')
      return
    }
    closeModal()
  }

  return (
    <>
      <div className="flex flex-nowrap items-center gap-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={() => submit('noDue')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#2D68C4] px-2.5 py-2 text-[11px] font-extrabold text-white hover:bg-[#245AA9]"
        >
          <CheckCircle2 size={14} />
          No Due
        </button>
        <button
          type="button"
          onClick={() => openModal('due')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E5A9A9] bg-white px-2.5 py-2 text-[11px] font-extrabold text-[#B33D3D] hover:bg-[#FFF7F7]"
        >
          <ReceiptText size={14} />
          Due
        </button>
        <button
          type="button"
          onClick={() => openModal('editRequest')}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#BFD1EC] bg-white px-2.5 py-2 text-[11px] font-extrabold text-[#2D68C4] hover:bg-[#F5F8FD]"
        >
          <PencilLine size={14} />
          Edit Request
        </button>
      </div>

      {mode && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4 py-6">
          <button
            type="button"
            className="absolute inset-0 bg-[#0F2747]/35"
            onClick={closeModal}
            aria-label="Close action dialog"
          />

          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-[#DDE6F2] bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E7EDF5] px-5 py-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.12em] text-[#2D68C4]">
                  Clearance Decision
                </p>
                <h3 className="mt-1 text-lg font-black text-ink">
                  {mode === 'due' ? 'Record Outstanding Due' : 'Request Student Correction'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-[#DFE7F2] p-2 text-muted hover:bg-[#F6F8FB]"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-5">
              <label className="text-sm font-extrabold text-ink">
                {mode === 'due' ? 'Due Reason' : 'Correction Reason'} <span className="text-[#C83F3F]">*</span>
              </label>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows="4"
                autoFocus
                placeholder={mode === 'due' ? 'Describe the outstanding due...' : 'Describe what the student needs to correct...'}
                className="mt-2 w-full resize-none rounded-xl border border-[#CDD9E8] bg-white px-3.5 py-3 text-sm text-ink outline-none focus:border-[#2D68C4] focus:ring-4 focus:ring-[#2D68C4]/10"
              />
              {error && <p className="mt-2 text-xs font-bold text-[#B33D3D]">{error}</p>}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E7EDF5] px-5 py-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl border border-[#D5DFEB] bg-white px-4 py-2.5 text-sm font-extrabold text-[#536176] hover:bg-[#F7F9FC]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => submit(mode)}
                className={`rounded-xl px-4 py-2.5 text-sm font-extrabold text-white ${mode === 'due' ? 'bg-[#B33D3D] hover:bg-[#9F3434]' : 'bg-[#2D68C4] hover:bg-[#245AA9]'}`}
              >
                {mode === 'due' ? 'Confirm Due' : 'Send Edit Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
