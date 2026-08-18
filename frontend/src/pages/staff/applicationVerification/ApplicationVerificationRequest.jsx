import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ApplicationVerificationStatusBadge from '../../../components/staff/applicationVerification/ApplicationVerificationStatusBadge.jsx'
import ApplicationVerificationActionPanel from '../../../components/staff/applicationVerification/ApplicationVerificationActionPanel.jsx'
import {
    getApplicationVerificationRequestById,
    performApplicationVerificationAction,
    setFeePaidStatus,
} from '../../../services/applicationVerificationStore.js'

export default function ApplicationVerificationRequest() {
    const { requestId } = useParams()
    const navigate = useNavigate()
    const [request, setRequest] = useState(null)

    function refresh() {
        setRequest(getApplicationVerificationRequestById(requestId))
    }

    useEffect(() => {
        refresh()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [requestId])

    function handleAction(action, note, options) {
        const result = performApplicationVerificationAction(requestId, action, note, options)
        if (result.success) {
            refresh()
        }
        return result
    }

    function handleToggleFee(paid) {
        setFeePaidStatus(requestId, paid)
        refresh()
    }

    if (!request) {
        return (
            <StaffLayout eyebrow="Application Verification Desk" title="Request Not Found" description="This request could not be located.">
                <button
                    type="button"
                    onClick={() => navigate('/staff/application-verification/dashboard')}
                    className="mt-6 rounded-xl border border-[#DDE6F3] bg-white px-4 py-2.5 text-sm font-bold text-muted hover:bg-[#F7F9FC]"
                >
                    Back to Dashboard
                </button>
            </StaffLayout>
        )
    }

    const data = request.applicationData || {}

    return (
        <StaffLayout
            eyebrow="Application Verification Desk"
            title={request.id}
            description={`${request.documentType} application submitted by ${request.studentName || data.name || 'the student'}.`}
        >
            <Link
                to="/staff/application-verification/dashboard"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary hover:text-primary-dark"
            >
                <ArrowLeft size={14} />
                Back to Application Queue
            </Link>

            <div className="mt-4">
                <ApplicationVerificationStatusBadge status={request.verificationStatus} />
            </div>

            <div className="mt-5 max-w-[820px] space-y-5">
                <div className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6">
                    <h3 className="text-sm font-black uppercase tracking-wider text-muted">Student Information</h3>
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Name" value={data.name || request.studentName} />
                        <Field label="Registration No." value={data.registrationNumber || request.studentId} />
                        <Field label="Department" value={data.departmentCode || request.departmentCode} />
                        <Field label="Session" value={data.session} />
                        <Field label="Email" value={data.email} />
                        <Field label="Phone" value={data.phone} />
                    </div>

                    <h3 className="mt-6 text-sm font-black uppercase tracking-wider text-muted">Application Details</h3>
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Field label="Document Type" value={request.documentType} />
                        <Field label="Purpose" value={request.purpose} />
                        <Field label="Submitted On" value={request.submittedAt} />
                        {request.documentType !== 'Clearance' && (
                            <Field label="Payable Amount" value={request.payableAmount ? `৳${request.payableAmount}` : '—'} />
                        )}
                        {request.deliveryType && <Field label="Delivery Type" value={request.deliveryType} />}
                        {request.certificateType && <Field label="Certificate Type" value={request.certificateType} />}
                        {request.semester && <Field label="Semester(s)" value={request.semester} />}
                    </div>
                </div>

                <div className="rounded-2xl border border-[#E2EAF5] bg-white p-5 sm:p-6">
                    <h3 className="text-sm font-black uppercase tracking-wider text-muted">Take Action</h3>
                    <p className="mt-2 text-xs leading-5 text-muted">
                        {request.documentType === 'Clearance'
                            ? 'Verify the application form is complete and correct.'
                            : 'Verify the application form and mark the fee as paid before approving.'}
                    </p>
                    <div className="mt-4">
                        <ApplicationVerificationActionPanel request={request} onAction={handleAction} onToggleFee={handleToggleFee} />
                    </div>
                </div>
            </div>
        </StaffLayout>
    )
}

function Field({ label, value }) {
    return (
        <div>
            <p className="text-xs font-bold text-muted">{label}</p>
            <p className="mt-1 text-sm font-extrabold text-ink">{value || '—'}</p>
        </div>
    )
}