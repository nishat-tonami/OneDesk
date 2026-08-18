import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import ApplicationVerificationRequestTable from '../../../components/staff/applicationVerification/ApplicationVerificationRequestTable.jsx'
import {
    getApplicationVerificationRequests,
    performApplicationVerificationAction,
    setFeePaidStatus,
} from '../../../services/applicationVerificationStore.js'

const DOCUMENT_TYPES = ['Clearance', 'Transcript', 'Certificate', 'Grade Sheet']

export default function ApplicationVerificationDashboard() {
    const [requests, setRequests] = useState([])
    const [search, setSearch] = useState('')
    const [typeFilter, setTypeFilter] = useState('All')

    function refresh() {
        const combined = DOCUMENT_TYPES.flatMap((type) => getApplicationVerificationRequests(type))
        setRequests(combined)
    }

    useEffect(() => {
        refresh()
    }, [])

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
            const matchesSearch =
                !query ||
                request.id.toLowerCase().includes(query) ||
                request.studentName.toLowerCase().includes(query) ||
                request.studentId.toLowerCase().includes(query)
            const matchesType = typeFilter === 'All' || request.documentType === typeFilter
            return matchesSearch && matchesType
        })
    }, [requests, search, typeFilter])

    return (
        <StaffLayout
            eyebrow="Application Verification Desk"
            title="Application Verification"
            description="Check application form details and fee payment before requests proceed for processing."
        >
            <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-4 sm:p-5">
                <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                    <div className="relative w-full md:max-w-[420px]">
                        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B99AA]" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by request ID, student name or ID"
                            className="w-full h-11 rounded-xl border border-[#DDE6F3] bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />
                    </div>

                    <select
                        value={typeFilter}
                        onChange={(event) => setTypeFilter(event.target.value)}
                        className="h-11 rounded-xl border border-[#DDE6F3] bg-white px-3.5 text-sm font-bold text-ink outline-none focus:border-primary"
                    >
                        <option value="All">All Document Types</option>
                        {DOCUMENT_TYPES.map((type) => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="mt-5">
                <ApplicationVerificationRequestTable requests={filteredRequests} onAction={handleAction} onToggleFee={handleToggleFee} />
            </div>
        </StaffLayout>
    )
}