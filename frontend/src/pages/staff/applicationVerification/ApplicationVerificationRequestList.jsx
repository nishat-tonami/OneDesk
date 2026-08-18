import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ApplicationVerificationRequestTable from '../../../components/staff/applicationVerification/ApplicationVerificationRequestTable.jsx'
import {
    getApplicationVerificationRequests,
    performApplicationVerificationAction,
    setFeePaidStatus,
} from '../../../services/applicationVerificationStore.js'

const pageConfig = {
    Clearance: { title: 'Clearance Requests', description: 'Clearance applications pending form verification.' },
    Transcript: { title: 'Transcript Requests', description: 'Transcript applications pending form and fee verification.' },
    Certificate: { title: 'Certificate Requests', description: 'Certificate applications pending form and fee verification.' },
    'Grade Sheet': { title: 'Grade Sheet Requests', description: 'Grade sheet applications pending form and fee verification.' },
}

export default function ApplicationVerificationRequestList({ documentType }) {
    const config = pageConfig[documentType]
    const [requests, setRequests] = useState([])
    const [search, setSearch] = useState('')

    function refresh() {
        setRequests(getApplicationVerificationRequests(documentType))
    }

    useEffect(() => {
        refresh()
    }, [documentType])

    function handleAction(requestId, action, note, options) {
        const result = performApplicationVerificationAction(requestId, action, note, options)
        refresh()
        return result
    }

    function handleToggleFee(requestId, paid) {
        setFeePaidStatus(requestId, paid)
        refresh()
    }

    const filteredRequests = useMemo(() => {
        const query = search.trim().toLowerCase()
        return requests.filter((request) => {
            return (
                !query ||
                request.id.toLowerCase().includes(query) ||
                request.studentName.toLowerCase().includes(query) ||
                request.studentId.toLowerCase().includes(query)
            )
        })
    }, [requests, search])

    return (
        <StaffLayout eyebrow="Application Verification Desk" title={config.title} description={config.description}>
            <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-4 sm:p-5">
                <div className="relative w-full md:max-w-[420px]">
                    <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B99AA]" />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search by request ID, student name or ID"
                        className="w-full h-11 rounded-xl border border-[#DDE6F3] bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                    />
                </div>
            </div>

            <div className="mt-5">
                <ApplicationVerificationRequestTable requests={filteredRequests} onAction={handleAction} onToggleFee={handleToggleFee} />
            </div>
        </StaffLayout>
    )
}