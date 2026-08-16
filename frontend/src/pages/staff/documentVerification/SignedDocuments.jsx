import {
    ArrowLeft,
    CheckCircle2,
    ChevronRight,
    Download,
    FileCheck2,
    FileText,
    Search,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import StaffLayout from '../../../layouts/StaffLayout.jsx'
import { getDocumentSigningRequests } from '../../../services/documentSigningStore.js'

export default function SignedDocuments() {
    const [search, setSearch] = useState('')
    const [documentType, setDocumentType] = useState('All')

    const requests = useMemo(() => {
        try {
            return getDocumentSigningRequests()
                .filter(
                    (request) =>
                        request.signStatus === 'Signed' ||
                        request.signStatus === 'Completed',
                )
        } catch {
            return []
        }
    }, [])

    const filteredRequests = useMemo(() => {
        const query = search.trim().toLowerCase()

        return requests.filter((request) => {
            const matchesType =
                documentType === 'All' ||
                request.document === documentType

            const matchesSearch =
                !query ||
                request.studentName?.toLowerCase().includes(query) ||
                request.studentId?.toLowerCase().includes(query) ||
                request.document?.toLowerCase().includes(query) ||
                request.id?.toLowerCase().includes(query)

            return matchesType && matchesSearch
        })
    }, [requests, search, documentType])

    function getDocumentIcon(type) {
        if (type === 'Transcript') {
            return <FileText size={18} />
        }

        if (type === 'Certificate') {
            return <FileCheck2 size={18} />
        }

        return <FileText size={18} />
    }

    function formatDate(value) {
        if (!value) return '—'

        const date = new Date(value)

        if (Number.isNaN(date.getTime())) {
            return value
        }

        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
    }

    return (
        <StaffLayout>
            <div className="min-h-screen bg-[#F5F8FD]">
                {/* Header */}
                <div className="border-b border-[#DDE6F3] bg-white">
                    <div className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-10 py-7">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <Link
                                    to="/staff/document-signing"
                                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#657890] hover:text-[#2D68C4] transition-colors"
                                >
                                    <ArrowLeft size={16} />
                                    Back to Documents for Signing
                                </Link>

                                <div className="mt-5 flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-xl bg-[#EAF2FF] text-[#2D68C4] flex items-center justify-center">
                                        <CheckCircle2 size={22} />
                                    </div>

                                    <div>
                                        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.025em] text-[#142B49]">
                                            Signed Documents
                                        </h1>

                                        <p className="mt-1 text-sm text-[#657890]">
                                            Documents that have been authorized and signed.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="shrink-0 rounded-xl border border-[#DDE6F3] bg-[#F8FAFD] px-4 py-3">
                                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#8191A6]">
                                    Signed Documents
                                </p>

                                <p className="mt-1 text-xl font-bold text-[#142B49]">
                                    {filteredRequests.length}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <main className="max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-10 py-8">
                    {/* Filters */}
                    <div className="rounded-2xl border border-[#DDE6F3] bg-white p-5 shadow-[0_4px_20px_rgba(31,71,127,0.04)]">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            {/* Search */}
                            <div className="relative w-full lg:max-w-[430px]">
                                <Search
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A9AAF]"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search by student name, ID or request ID"
                                    className="w-full h-[46px] rounded-xl border border-[#CDD9E8] bg-white pl-11 pr-4 text-sm text-[#142B49] outline-none transition focus:border-[#2D68C4] focus:ring-4 focus:ring-[#2D68C4]/10"
                                />
                            </div>

                            {/* Document type */}
                            <div className="flex flex-wrap gap-2">
                                {['All', 'Transcript', 'Certificate', 'Grade Sheet'].map(
                                    (type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setDocumentType(type)}
                                            className={`px-4 py-2.5 rounded-lg text-sm font-bold transition-colors ${documentType === type
                                                ? 'bg-[#2D68C4] text-white'
                                                : 'border border-[#D6E0EC] bg-white text-[#657890] hover:border-[#2D68C4] hover:text-[#2D68C4]'
                                                }`}
                                        >
                                            {type}
                                        </button>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="mt-6 overflow-hidden rounded-2xl border border-[#DDE6F3] bg-white shadow-[0_4px_20px_rgba(31,71,127,0.04)]">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px]">
                                <thead>
                                    <tr className="border-b border-[#DDE6F3] bg-[#F8FAFD]">
                                        <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.08em] text-[#71839A]">
                                            Request
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.08em] text-[#71839A]">
                                            Student
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.08em] text-[#71839A]">
                                            Document
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.08em] text-[#71839A]">
                                            Signed On
                                        </th>

                                        <th className="px-6 py-4 text-left text-xs font-black uppercase tracking-[0.08em] text-[#71839A]">
                                            Status
                                        </th>

                                        <th className="px-6 py-4 text-right text-xs font-black uppercase tracking-[0.08em] text-[#71839A]">
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredRequests.map((request) => (
                                        <tr
                                            key={request.id}
                                            className="border-b border-[#E8EEF6] last:border-b-0 hover:bg-[#FBFCFE] transition-colors"
                                        >
                                            {/* Request */}
                                            <td className="px-6 py-5">
                                                <p className="text-sm font-bold text-[#142B49]">
                                                    {request.id}
                                                </p>

                                                <p className="mt-1 text-xs text-[#8191A6]">
                                                    {request.generatedDocumentId || '—'}
                                                </p>
                                            </td>

                                            {/* Student */}
                                            <td className="px-6 py-5">
                                                <p className="text-sm font-bold text-[#142B49]">
                                                    {request.studentName || '—'}
                                                </p>

                                                <p className="mt-1 text-xs text-[#71839A]">
                                                    {request.studentId || '—'}
                                                </p>
                                            </td>

                                            {/* Document */}
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-lg bg-[#EEF4FC] text-[#2D68C4] flex items-center justify-center">
                                                        {getDocumentIcon(request.document)}
                                                    </div>

                                                    <div>
                                                        <p className="text-sm font-bold text-[#142B49]">
                                                            {request.document || 'Document'}
                                                        </p>

                                                        {request.deliveryType && (
                                                            <p className="mt-1 text-xs text-[#8191A6]">
                                                                {request.deliveryType}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Signed On */}
                                            <td className="px-6 py-5 text-sm text-[#657890]">
                                                {formatDate(
                                                    request.signedAt ||
                                                    request.updatedAt ||
                                                    request.generatedAt,
                                                )}
                                            </td>

                                            {/* Status */}
                                            <td className="px-6 py-5">
                                                <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF7EF] px-3 py-1.5 text-xs font-bold text-[#267A46]">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#38A169]" />
                                                    Signed
                                                </span>
                                            </td>

                                            {/* Action */}
                                            <td className="px-6 py-5 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    {request.documentUrl && (
                                                        <a
                                                            href={request.documentUrl}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="inline-flex items-center gap-2 rounded-lg border border-[#D6E0EC] px-3 py-2 text-xs font-bold text-[#657890] hover:border-[#2D68C4] hover:text-[#2D68C4] transition-colors"
                                                        >
                                                            <Download size={15} />
                                                            Download
                                                        </a>
                                                    )}

                                                    <Link
                                                        to={`/staff/document-signing/${request.id}`}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2D68C4] px-3 py-2 text-xs font-bold text-white hover:bg-[#255CAF] transition-colors"
                                                    >
                                                        View
                                                        <ChevronRight size={15} />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Empty state */}
                        {filteredRequests.length === 0 && (
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto w-12 h-12 rounded-xl bg-[#EEF4FC] text-[#2D68C4] flex items-center justify-center">
                                    <FileCheck2 size={22} />
                                </div>

                                <h3 className="mt-4 text-base font-bold text-[#142B49]">
                                    No signed documents found
                                </h3>

                                <p className="mt-2 max-w-[430px] mx-auto text-sm leading-6 text-[#71839A]">
                                    {search || documentType !== 'All'
                                        ? 'Try changing the search or document type filter.'
                                        : 'Documents signed by the authorization officer will appear here.'}
                                </p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </StaffLayout>
    )
}