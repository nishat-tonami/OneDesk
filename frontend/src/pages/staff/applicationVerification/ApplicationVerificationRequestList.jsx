import ScrutinyQueuePage from '../../../components/staff/applicationVerification/ScrutinyQueuePage.jsx'

const pageConfig = {
    Transcript: { title: 'Transcript Requests', description: 'Transcript applications waiting for your review.' },
    Certificate: { title: 'Certificate Requests', description: 'Certificate applications waiting for your review.' },
    'Grade Sheet': { title: 'Grade Sheet Requests', description: 'Grade sheet applications waiting for your review.' },
}

export default function ApplicationVerificationRequestList({ documentType }) {
    const config = pageConfig[documentType]
    return <ScrutinyQueuePage documentType={documentType} title={config.title} description={config.description} />
}