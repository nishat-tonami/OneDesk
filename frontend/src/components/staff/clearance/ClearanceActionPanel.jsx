import { CheckCircle2, ReceiptText, Pencil, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { canCurrentOfficerAct, getClearanceOfficeSummary } from '../../../services/clearanceRequestStore.js'
import ClearanceStatusBadge from './ClearanceStatusBadge.jsx'

const DEPT_DUE_CATEGORIES = [
  'Department Society Dues',
  'Seminar Library Book(s)',
  'Lab Equipment / Component Return',
  'Resource Fee',
]

export default function ClearanceActionPanel({ request, onAction, compact = false }) {
  const [mode, setMode] = useState('')
  const [note, setNote] = useState('')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [error, setError] = useState('')

  const summary = useMemo(() => getClearanceOfficeSummary(request), [request])
  const unit = summary.unit
  const office = summary.office
  const permission = canCurrentOfficerAct(request)
  const isHead = office?.level === 'head'
  const isDeptOffice = office?.key === 'department'

  if (!unit) return null

  if (!permission.allowed) {
    if (compact) {
      return (
        <div className="flex items-center gap-2">
          <ClearanceStatusBadge status={unit.status} />
        </div>
      )
    }
    if (unit.status !== 'head-pending') return null
    return (
      <p className="text-xs leading-5 text-muted">
        Your recommendation has been forwarded to {office?.headDesignation || 'the Office Head'} for approval.
      </p>
    )
  }

  function openAction(next) {
    setMode(next)
    setNote('')
    setSelectedCategories([])
    setError('')
  }

  function closeAction() {
    setMode('')
    setNote('')
    setSelectedCategories([])
    setError('')
  }

  function toggleCategory(category) {
    let updated
    if (selectedCategories.includes(category)) {
      updated = selectedCategories.filter((c) => c !== category)
    } else {
      updated = [...selectedCategories, category]
    }
    setSelectedCategories(updated)

    // Auto-update note prefix based on selected categories
    if (updated.length > 0) {
      const prefix = `Outstanding: ${updated.join(', ')}.`
      const cleanNote = note.replace(/^Outstanding: [^.\n]+\.\s*/, '')
      setNote(cleanNote ? `${prefix} ${cleanNote}` : prefix)
    }
  }

  function submit(action, actionNote = '') {
    const result = onAction?.(request.id, action, actionNote)
    if (result?.success === false) {
      setError(result.message || 'Unable to update clearance.')
      return
    }
    closeAction()
  }

  const isNoteRequired = ['due', 'editRequest', 'headEditRequest', 'headReject', 'headSendBack'].includes(mode)
  const isSubmitDisabled = isNoteRequired && !note.trim()

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {isHead ? (
          <>
            <button onClick={() => openAction('headAccept')} className="inline-flex items-center gap-1 rounded-md bg-[#2D68C4] px-3 py-2 text-sm font-extrabold text-white hover:bg-[#245AA9]">
              <CheckCircle2 size={14} /> Approve
            </button>
            <button onClick={() => openAction('headReject')} className="inline-flex items-center gap-1 rounded-md border border-[#E5A9A9] px-3 py-2 text-sm font-extrabold text-[#B33D3D]">
              <XCircle size={14} /> Reject
            </button>
            <button onClick={() => openAction('headSendBack')} className="inline-flex items-center gap-1 rounded-md border border-[#E5A9A9] px-3 py-2 text-sm font-extrabold text-[#B33D3D]">
              <XCircle size={14} /> Send Back
            </button>
            <button onClick={() => openAction('headEditRequest')} className="inline-flex items-center gap-1 rounded-md border border-[#E5C98A] px-3 py-2 text-sm font-extrabold text-[#A26613]">
              <Pencil size={14} /> Edit Request
            </button>
          </>
        ) : (
          <>
            <button onClick={() => openAction('noDue')} className="inline-flex items-center gap-1 rounded-md bg-[#2D68C4] px-3 py-2 text-sm font-extrabold text-white hover:bg-[#245AA9]">
              <CheckCircle2 size={14} /> Not Due
            </button>
            <button onClick={() => openAction('due')} className="inline-flex items-center gap-1 rounded-md border border-[#E5A9A9] px-3 py-2 text-sm font-extrabold text-[#B33D3D]">
              <ReceiptText size={14} /> Due
            </button>
            <button onClick={() => openAction('editRequest')} className="inline-flex items-center gap-1 rounded-md border border-[#E5C98A] px-3 py-2 text-sm font-extrabold text-[#A26613]">
              <Pencil size={14} /> Edit Request
            </button>
          </>
        )}
      </div>

      {mode && (
        <div className="mt-4 rounded-xl border border-[#DDE6F2] bg-[#FAFCFF] p-4">
          {mode === 'noDue' || mode === 'headAccept' ? (
            <>
              <p className="text-sm font-extrabold text-ink">Are you sure?</p>
              <div className="mt-3 flex gap-2">
                <button onClick={() => submit(mode, '')} className="rounded-lg bg-[#2D68C4] px-4 py-2 text-sm font-bold text-white hover:bg-[#245AA9]">
                  Yes
                </button>
                <button onClick={closeAction} className="rounded-lg border px-4 py-2 text-sm font-bold">
                  No
                </button>
              </div>
            </>
          ) : (
            <>
              <label className="text-sm font-extrabold text-ink">
                {mode === 'due' ? 'Record Departmental Due' : 'Reason'} <span className="text-red-500">*</span>
              </label>

              {/* Department Dues Quick Selection Checkboxes */}
              {mode === 'due' && isDeptOffice && (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {DEPT_DUE_CATEGORIES.map((category) => (
                    <label key={category} className="flex items-center gap-2 rounded-lg border border-[#E2E9F2] bg-white p-2.5 text-xs font-bold text-ink cursor-pointer hover:bg-[#F4F7FC]">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category)}
                        onChange={() => toggleCategory(category)}
                        className="rounded border-gray-300 text-[#2D68C4] focus:ring-[#2D68C4]"
                      />
                      {category}
                    </label>
                  ))}
                </div>
              )}

              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={mode === 'due' ? 'Provide specific details regarding the outstanding due...' : 'Enter reason for this action...'}
                className="mt-3 w-full rounded-xl border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2D68C4]/20"
                rows="3"
              />

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => submit(mode, note)}
                  disabled={isSubmitDisabled}
                  className={`rounded-lg px-4 py-2 text-sm font-bold text-white transition ${isSubmitDisabled ? 'bg-gray-300 cursor-not-allowed' : 'bg-[#2D68C4] hover:bg-[#245AA9]'
                    }`}
                >
                  {mode === 'due' ? 'Confirm Due' : mode === 'headReject' ? 'Reject' : mode === 'headSendBack' ? 'Send Back' : 'Send Edit Request'}
                </button>
                <button onClick={closeAction} className="rounded-lg border px-4 py-2 text-sm font-bold">
                  Cancel
                </button>
              </div>
            </>
          )}
          {error && <p className="mt-2 text-xs font-bold text-red-600">{error}</p>}
        </div>
      )}
    </div>
  )
}
