import { CheckCircle2, ReceiptText, X, XCircle, Pencil } from 'lucide-react'
import { useMemo, useState } from 'react'
import { canCurrentOfficerAct, getClearanceOfficeSummary } from '../../../services/clearanceRequestStore.js'
import ClearanceStatusBadge from './ClearanceStatusBadge.jsx'

export default function ClearanceActionPanel({ request, onAction, compact = false }) {
  const [mode, setMode] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  const summary = useMemo(() => getClearanceOfficeSummary(request), [request])
  const unit = summary.unit
  const office = summary.office
  const permission = canCurrentOfficerAct(request)
  const isHead = office?.level === 'head'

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
    setNote(nextMode === 'headReject' ? '' : unit.dueReason || '')
    setError('')
  }

  function closeModal() {
    setMode('')
    setNote('')
    setError('')
  }

  function submit(action, actionNote = note) {
    const result = onAction?.(request.id, action, actionNote)
    if (result?.success === false) {
      setError(result.message || 'Unable to update clearance.')
      return
    }
    closeModal()
  }

  const isRejectModal = mode === 'headReject'
  const isDueModal = mode === 'due'
  const isNoDueConfirm = mode === 'noDue'
  const isApproveConfirm = mode === 'headAccept'
  const isEditRequest = mode === 'editRequest'
  const requiresNote = isRejectModal || isDueModal || isEditRequest

  const modalTitle = isRejectModal
    ? 'Reject Clearance Recommendation'
    : isDueModal
      ? 'Record Outstanding Due'
      : isApproveConfirm
        ? 'Confirm Clearance Approval'
        : 'Confirm No Due'

  const modalLabel = isRejectModal ? 'Rejection Reason' : isEditRequest ? 'Correction Reason' : 'Due Reason'
  const modalPlaceholder = isRejectModal
    ? 'Explain why this clearance recommendation is being rejected...'
    : isEditRequest
      ? 'Describe the correction required from the student...'
      : 'Describe the outstanding due...'

  const modalMessage = isApproveConfirm
    ? 'Approve this No Due recommendation?'
    : isNoDueConfirm
      ? 'Confirm this student as Not Due?'
      : ''

  const confirmLabel = isRejectModal
    ? 'Confirm Reject'
    : isDueModal
      ? 'Confirm Due'
      : isEditRequest
        ? 'Send Edit Request'
        : isApproveConfirm
        ? 'Confirm Approve'
        : 'Confirm No Due'

  return (
    <>
      {isHead ? (
        <div className="flex flex-nowrap items-center gap-0.5 whitespace-nowrap">
          <button
            type="button"
            onClick={() => openModal('headAccept')}
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#2D68C4] px-1.5 py-1 text-[9px] font-extrabold text-white hover:bg-[#245AA9]"
          >
            <CheckCircle2 size={10} />
            Approve
          </button>
          <button
            type="button"
            onClick={() => openModal('headReject')}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E5A9A9] bg-white px-1.5 py-1 text-[9px] font-extrabold text-[#B33D3D] hover:bg-[#FFF7F7]"
          >
            <XCircle size={10} />
            Reject
          </button>
        </div>
      ) : (
        <div className="flex flex-nowrap items-center gap-0.5 whitespace-nowrap">
          <button
            type="button"
            onClick={() => openModal('noDue')}
            className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#2D68C4] px-1.5 py-1 text-[9px] font-extrabold text-white hover:bg-[#245AA9]"
          >
            <CheckCircle2 size={10} />
            Not Due
          </button>
          <button
            type="button"
            onClick={() => openModal('due')}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E5A9A9] bg-white px-1.5 py-1 text-[9px] font-extrabold text-[#B33D3D] hover:bg-[#FFF7F7]"
          >
            <ReceiptText size={10} />
            Due
          </button>
          <button
            type="button"
            onClick={() => openModal('editRequest')}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E5C98A] bg-white px-1.5 py-1 text-[9px] font-extrabold text-[#A26613] hover:bg-[#FFF7E9]"
          >
            <Pencil size={10} />
            Edit Request
          </button>
        </div>
      )}

      {mode && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center px-4 py-6">
          <button
            type="button"
            className="absolute inset-0 bg-[#0F2747]/35"
            onClick={closeModal}
            aria-label="Close action dialog"
          />

          <div className="relative z-10 w-full max-w-lg whitespace-normal break-words rounded-2xl border border-[#DDE6F2] bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#E7EDF5] px-5 py-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.12em] text-[#2D68C4]">
                  Clearance Decision
                </p>
                <h3 className="mt-1 text-lg font-black text-ink">{modalTitle}</h3>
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
              {requiresNote ? (
                <>
                  <label className="block text-sm font-extrabold text-ink">
                    {modalLabel} <span className="text-[#C83F3F]">*</span>
                  </label>
                  <textarea
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    rows="4"
                    autoFocus
                    placeholder={modalPlaceholder}
                    className="mt-2 block w-full resize-none rounded-xl border border-[#CDD9E8] bg-white px-3.5 py-3 text-sm text-ink outline-none focus:border-[#2D68C4] focus:ring-4 focus:ring-[#2D68C4]/10"
                  />
                </>
              ) : (
                <p className="max-w-full whitespace-normal break-words text-sm leading-6 text-[#536176]">{modalMessage}</p>
              )}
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
                onClick={() => submit(mode, requiresNote ? note : '')}
                className={`rounded-xl px-4 py-2.5 text-sm font-extrabold text-white ${
                  isRejectModal || isDueModal
                    ? 'bg-[#B33D3D] hover:bg-[#9F3434]'
                    : 'bg-[#2D68C4] hover:bg-[#245AA9]'
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
