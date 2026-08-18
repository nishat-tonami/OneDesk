import {
    CheckCircle2,
    Clock3,
    FileCheck2,
    Search,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import StaffLayout from '../../../layouts/StaffLayout.jsx'
import DocumentSigningRequestTable from '../../../components/staff/documentVerification/DocumentSigningRequestTable.jsx'
import DocumentSigningConfirmModal from '../../../components/staff/documentVerification/DocumentSigningConfirmModal.jsx'

import {
    getDocumentSigningRequests,
    performDocumentSigningAction,
} from '../../../services/documentSigningStore.js'

export default function DocumentSigningDashboard() {
    const navigate = useNavigate()

    const [requests, setRequests] = useState([])
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('Pending')
    const [confirmRequest, setConfirmRequest] = useState(null)

    function refresh() {
        setRequests(getDocumentSigningRequests())
    }

    useEffect(() => {
        refresh()
    }, [])

    function handleAction(requestId, action, note) {
        /*
         * Signing requires explicit confirmation.
         * Other actions continue through the existing workflow.
         */
        if (action === 'signApprove') {
            const request = requests.find(
                (item) => item.id === requestId,
            )

            if (request) {
                setConfirmRequest(request)
            }

            return
        }

        performDocumentSigningAction(
            requestId,
            action,
            note,
        )

        refresh()
    }

    function handleConfirmSigning() {
        if (!confirmRequest) return

        performDocumentSigningAction(
            confirmRequest.id,
            'signApprove',
            '',
        )

        setConfirmRequest(null)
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

            const matchesStatus =
                statusFilter === 'All' ||
                request.signingStatus === statusFilter

            return matchesSearch && matchesStatus
        })
    }, [requests, search, statusFilter])

    const pendingCount = requests.filter(
        (request) => request.signingStatus === 'Pending',
    ).length

    const signedCount = requests.filter(
        (request) => request.signingStatus === 'Signed',
    ).length

    const readyCount = requests.filter(
        (request) => request.readyForCollectionAt,
    ).length

    return (
        <StaffLayout
            eyebrow="DOCUMENT AUTHORIZATION OFFICE"
            title="Document Signing & Authorization"
            description="Authorize verified academic documents before they are released for collection."
        >
            <div className="mt-8 w-full">

                {/* Heading */}
                <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.14em] text-primary">
                        SIGNING QUEUE
                    </p>

                    <h2 className="mt-2 text-[22px] font-black tracking-[-0.025em] text-[#132238]">
                        Verified Documents
                    </h2>

                    <p className="mt-1 text-[12px] text-[#71849A]">
                        Review the final document before authorizing release.
                    </p>
                </div>

                {/* Filters */}
                <div className="mt-8 rounded-2xl border border-[#E2EAF5] bg-white p-4 sm:p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

                        {/* Search */}
                        <div className="relative w-full md:max-w-[420px]">
                            <Search
                                size={17}
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B99AA]"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search by request ID, student name or ID"
                                className="h-11 w-full rounded-xl border border-[#DDE6F3] bg-white pl-10 pr-4 text-sm font-bold text-black outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                            />
                        </div>

                        {/* Status Filter */}
                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                            className="h-11 w-full md:w-auto rounded-xl border border-[#DDE6F3] bg-white px-4 text-sm font-bold text-black outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        >
                            <option value="Pending">
                                Awaiting Authorization
                            </option>

                            <option value="Signed">
                                Signed
                            </option>

                            <option value="All">
                                All
                            </option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="mt-5">
                    <DocumentSigningRequestTable
                        requests={filteredRequests}
                        onAction={handleAction}
                        onView={(requestId) =>
                            navigate(
                                `/staff/document-signing/${requestId}`,
                            )
                        }
                    />
                </div>
            </div>

            {/* Sign & Approve Confirmation */}
            <DocumentSigningConfirmModal
                request={confirmRequest}
                onCancel={() => setConfirmRequest(null)}
                onConfirm={handleConfirmSigning}
            />
        </StaffLayout>
    )
}