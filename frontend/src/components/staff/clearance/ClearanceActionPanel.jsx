import { CheckCircle2, ReceiptText, Pencil, XCircle } from 'lucide-react'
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
    const statusMessage = {
      'head-pending': 'No Due was submitted and is awaiting Library Head approval.',
      'due': 'Outstanding due was recorded and is awaiting further review.',
      'edit-requested': 'Edit request was submitted and is awaiting student action.',
    }[unit.status]

    return (
      <div className={compact ? 'flex items-center gap-2' : 'rounded-2xl border border-[#E2E9F2] bg-[#F8FAFD] p-4'}>
        <ClearanceStatusBadge status={unit.status} />
        {!compact && (
          <p className="mt-2 text-xs leading-5 text-muted">
            {statusMessage || permission.reason}
          </p>
        )}
      </div>
    )
  }

  function openAction(next) { setMode(next); setNote(''); setError('') }
  function closeAction() { setMode(''); setNote(''); setError('') }
  function submit(action, actionNote='') {
    const result = onAction?.(request.id, action, actionNote)
    if (result?.success === false) { setError(result.message || 'Unable to update clearance.'); return }
    closeAction()
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {isHead ? <>
          <button onClick={()=>openAction('headAccept')} className="inline-flex items-center gap-1 rounded-md bg-[#2D68C4] px-3 py-2 text-sm font-extrabold text-white hover:bg-[#245AA9]"><CheckCircle2 size={14}/>Approve</button>
          <button onClick={()=>openAction('headReject')} className="inline-flex items-center gap-1 rounded-md border border-[#E5A9A9] px-3 py-2 text-sm font-extrabold text-[#B33D3D]"><XCircle size={14}/>Reject</button>
          <button onClick={()=>openAction('headSendBack')} className="inline-flex items-center gap-1 rounded-md border border-[#E5A9A9] px-3 py-2 text-sm font-extrabold text-[#B33D3D]"><XCircle size={14}/>Send Back</button>
          <button onClick={()=>openAction('headEditRequest')} className="inline-flex items-center gap-1 rounded-md border border-[#E5C98A] px-3 py-2 text-sm font-extrabold text-[#A26613]"><Pencil size={14}/>Edit Request</button>
        </> : <>
          <button onClick={()=>openAction('noDue')} className="inline-flex items-center gap-1 rounded-md bg-[#2D68C4] px-3 py-2 text-sm font-extrabold text-white"><CheckCircle2 size={14}/>Not Due</button>
          <button onClick={()=>openAction('due')} className="inline-flex items-center gap-1 rounded-md border border-[#E5A9A9] px-3 py-2 text-sm font-extrabold text-[#B33D3D]"><ReceiptText size={14}/>Due</button>
          <button onClick={()=>openAction('editRequest')} className="inline-flex items-center gap-1 rounded-md border border-[#E5C98A] px-3 py-2 text-sm font-extrabold text-[#A26613]"><Pencil size={14}/>Edit Request</button>
        </>}
      </div>

      {mode && <div className="mt-4 rounded-xl border border-[#DDE6F2] bg-[#FAFCFF] p-4">
        {mode === 'noDue' || mode === 'headAccept' ? <>
          <p className="text-sm font-extrabold text-ink">Are you sure?</p>
          <div className="mt-3 flex gap-2"><button onClick={()=>submit(mode,'')} className="rounded-lg bg-[#2D68C4] px-4 py-2 text-sm font-bold text-white">Yes</button><button onClick={closeAction} className="rounded-lg border px-4 py-2 text-sm font-bold">No</button></div>
        </> : <>
          <label className="text-sm font-extrabold text-ink">{mode === 'due' ? 'Record Outstanding Due' : 'Reason'}</label>
          <textarea value={note} onChange={e=>setNote(e.target.value)} className="mt-2 w-full rounded-xl border p-3" rows="3" />
          <div className="mt-3 flex gap-2"><button onClick={()=>submit(mode,note)} className="rounded-lg bg-[#2D68C4] px-4 py-2 text-sm font-bold text-white">{mode==='due'?'Confirm Due':mode==='headReject'?'Reject':mode==='headSendBack'?'Send Back':'Send Edit Request'}</button><button onClick={closeAction} className="rounded-lg border px-4 py-2 text-sm font-bold">Cancel</button></div>
        </>}
        {error && <p className="mt-2 text-xs font-bold text-red-600">{error}</p>}
      </div>}
    </div>
  )
}
