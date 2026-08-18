import { FolderCheck, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StaffLayout from '../../../layouts/StaffLayout.jsx'
import { getDocumentDeliveryRequests } from '../../../services/documentDeliveryStore.js'

export default function CollectedDocuments() {
    const [requests, setRequests] = useState([])
    const [search, setSearch] = useState('')
    const [documentFilter, setDocumentFilter] = useState('All')

    useEffect(() => {
        setRequests(
            getDocumentDeliveryRequests().filter(
                (request) => request.deliveryStatus === 'Collected',
            ),
        )
    }, [])

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()

        return requests.filter((request) => {
            const matchesSearch =
                !query ||
                request.id.toLowerCase().includes(query) ||
                request.studentName.toLowerCase().includes(query) ||
                request.studentId.toLowerCase().includes(query)

            const matchesDocument =
                documentFilter === 'All' ||
                request.document === documentFilter

            return matchesSearch && matchesDocument
        })
    }, [requests, search, documentFilter])

    return (
        <StaffLayout
            eyebrow="Delivery & Collection Office"
            title="Collected Documents"
            description="Historical register of documents handed over to students."
        >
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
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search by request ID, student name or ID"
                            className="h-11 w-full rounded-xl border border-[#DDE6F3] bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                        />
                    </div>

                    {/* Document Filter */}
                    <select
                        value={documentFilter}
                        onChange={(event) => setDocumentFilter(event.target.value)}
                        className="h-11 w-full md:w-auto rounded-xl border border-[#DDE6F3] bg-white px-4 text-sm font-bold text-black outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                    >
                        <option value="All">All Documents</option>
                        <option value="Transcript">Transcript Application</option>
                        <option value="Certificate">Certificate Application</option>
                    </select>
                </div>
            </div>

            {/* Table */}
            <div className="mt-5 rounded-2xl border border-[#E2EAF5] bg-white overflow-hidden shadow-sm">
                {filtered.length ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px]">
                            <thead>
                                <tr className="border-b border-[#E2EAF5] bg-[#F8FAFD]">
                                    <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted">
                                        Request ID
                                    </th>

                                    <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted">
                                        Student
                                    </th>

                                    <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted">
                                        Document
                                    </th>

                                    <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted">
                                        Collected At
                                    </th>

                                    <th className="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted">
                                        Details
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {filtered.map((request) => (
                                    <tr
                                        key={request.id}
                                        className="border-b border-[#EDF1F6] last:border-b-0 hover:bg-[#FBFCFE]"
                                    >
                                        <td className="px-4 py-3 text-sm font-extrabold text-primary whitespace-nowrap">
                                            {request.id}
                                        </td>

                                        <td className="px-4 py-3">
                                            <p className="text-sm font-bold text-ink">
                                                {request.studentName}
                                            </p>

                                            <p className="mt-0.5 text-xs text-muted">
                                                {request.studentId}
                                            </p>
                                        </td>

                                        <td className="px-4 py-3 text-sm font-bold text-ink whitespace-nowrap">
                                            {request.document}
                                        </td>

                                        <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">
                                            {request.collectedAt
                                                ? new Date(
                                                    request.collectedAt,
                                                ).toLocaleString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })
                                                : '—'}
                                        </td>

                                        <td className="px-4 py-3">
                                            <Link
                                                to={`/staff/document-delivery/${request.id}`}
                                                className="text-xs font-extrabold text-primary hover:text-primary-dark"
                                            >
                                                View Details
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-10 text-center">
                        <FolderCheck
                            size={28}
                            className="mx-auto text-[#B6C2D0]"
                        />

                        <p className="mt-3 text-sm font-bold text-ink">
                            No documents found.
                        </p>

                        <p className="mt-1 text-xs text-muted">
                            Try changing the search or document filter.
                        </p>
                    </div>
                )}
            </div>
        </StaffLayout>
    )
}