import ScrutinyQueuePage from '../../../components/staff/applicationVerification/ScrutinyQueuePage.jsx'

export default function ApplicationVerificationDashboard() {
    return (
        <ScrutinyQueuePage
            title="Application Verification"
            description="Front Queue: check payments and attachments. Central Audit: confirm results are finalized and the student is eligible."
        />
    )
}