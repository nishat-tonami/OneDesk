import { useEffect, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import DocumentVerificationRequestTable from '../../../components/staff/documentVerification/DocumentVerificationRequestTable.jsx'
import {
    getDocumentVerificationRequests,
    updateDocumentVerificationRequest,
} from '../../../services/documentVerificationStore.js'

export default function DocumentVerificationDashboard() {
    const [requests, setRequests] = useState([])

    function refresh() {
        setRequests(getDocumentVerificationRequests())
    }

    useEffect(() => {
        refresh()
    }, [])

    function handleAction(requestId, action, note) {
        updateDocumentVerificationRequest(requestId, action, note)
        refresh()
    }

    const latestApplications = requests.slice(0, 5)

    return (
        <StaffLayout
            eyebrow="Document Verification Office"
            title="Document Verification Dashboard"
            description="Compare newly generated documents against official records before approving them for signing."
        >
            <section className="mt-8">
                <div className="mb-4 flex items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.15em] text-primary">Latest Applications</p>
                        <h2 className="mt-1 text-xl font-black text-ink">Recent documents ready for verification</h2>
                    </div>
                    <p className="text-xs font-bold text-muted">Showing latest {latestApplications.length}</p>
                </div>

                <DocumentVerificationRequestTable requests={latestApplications} onAction={handleAction} />
            </section>
        </StaffLayout>
    )
}