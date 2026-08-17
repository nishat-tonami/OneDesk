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
import {
    getDocumentSigningRequests,
    performDocumentSigningAction,
} from '../../../services/documentSigningStore.js'

export default function DocumentSigningDashboard() {
    const navigate = useNavigate()

    const [requests, setRequests] = useState([])
    const [search, setSearch] = useState('')
    const [statusFilter, setStatusFilter] = useState('Pending')

    function refresh() {
        setRequests(getDocumentSigningRequests())
    }

    useEffect(() => {
        refresh()
    }, [])

    function handleAction(requestId, action, note) {
        performDocumentSigningAction(
            requestId,
            action,
            note,
        )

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
                <div className="mt-8">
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
                <div className="mt-5 rounded-2xl border border-[#DCE5F0] bg-white p-4 shadow-[0_3px_14px_rgba(31,71,127,0.04)]">
                    <div className="flex flex-col gap-3 lg:flex-row">
                        <div className="relative flex-1">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#91A0B1]"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search by request ID, student name, or student ID"
                                className="h-10 w-full rounded-xl border border-[#DCE5F0] bg-[#FBFCFE] pl-9 pr-3 text-[12px] font-semibold text-[#17283D] outline-none focus:border-[#2D68C4]"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                            className="h-10 rounded-xl border border-[#DCE5F0] bg-[#FBFCFE] px-3 text-[12px] font-bold text-[#536A84] outline-none focus:border-[#2D68C4]"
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
        </StaffLayout>
    )
}