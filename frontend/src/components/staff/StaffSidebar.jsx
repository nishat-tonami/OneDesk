import {
    Bell,
    FileCheck2,
    FileText,
    Home,
    LogOut,
    ClipboardList,
    ChevronDown,
    FileOutput,
    UserRound,
    FileSearch,
} from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'
import Logo from '../Logo.jsx'
import { getCurrentStaffUser } from '../../services/mockAuth.js'

export default function StaffSidebar({ onLogout }) {
    const location = useLocation()
    const staffUser = getCurrentStaffUser()
    const role = staffUser?.role

    const [expandedCertificate, setExpandedCertificate] = useState(
        location.pathname.includes('/staff/certificates')
    )

    const [expandedTranscript, setExpandedTranscript] = useState(
        location.pathname.includes('/staff/transcripts')
    )

    const [expandedGradeSheet, setExpandedGradeSheet] = useState(
        location.pathname.includes('/staff/grade-sheets')
    )
    const [expandedDocumentGeneration, setExpandedDocumentGeneration] = useState(
        location.pathname.includes('/staff/document-generation')
    )
    const [expandedDocumentVerification, setExpandedDocumentVerification] = useState(
        location.pathname.includes('/staff/document-verification')
    )

    const certificateMenu = [
        {
            label: 'Clearance Requests',
            icon: Bell,
            to: '/staff/certificates',
        },
    ]

    const transcriptMenu = [
        {
            label: 'Verification',
            icon: ClipboardList,
            to: '/staff/transcripts/verification',
        },
        {
            label: 'Processing',
            icon: FileText,
            to: '/staff/transcripts/processing',
        },
    ]

    const gradeSheetMenu = [
        {
            label: 'Requests',
            icon: ClipboardList,
            to: '/staff/grade-sheets',
        },
    ]

    const showCertificate = role === 'officer'
    const showTranscript = role === 'authority' || role === 'registrar'
    const showGradeSheet = role === 'registrar'
    const showDocumentGeneration = role === 'generator'
    const showDocumentVerification = role === 'verifier'
    const staffRoleNames = {
        officer: 'Clearance Officer',
        authority: 'Department Authority',
        registrar: 'Registrar Staff',
        generator: 'Document Generation Officer',
        verifier: 'Document Verification Officer',
    }

    return (
        <aside className="hidden lg:flex w-[250px] shrink-0 min-h-screen bg-[#1F477F] text-white px-5 py-6 flex-col">
            <Logo light />

            <nav className="mt-10 space-y-1.5 flex-1 overflow-y-auto">

                {/* Dashboard */}
                <NavLink
                    to="/staff/dashboard"
                    className={({ isActive }) =>
                        `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${isActive
                            ? 'bg-white/14 text-white'
                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                        }`
                    }
                >
                    <Home size={18} />
                    Dashboard
                </NavLink>

                {/* Certificate */}
                {showCertificate && (
                    <div>
                        <button
                            type="button"
                            onClick={() =>
                                setExpandedCertificate(!expandedCertificate)
                            }
                            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/65 hover:bg-white/8 hover:text-white transition-colors"
                        >
                            <FileCheck2 size={18} />

                            <span className="flex-1 text-left">
                                Certificate
                            </span>

                            <ChevronDown
                                size={16}
                                className={`transition-transform ${expandedCertificate ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {expandedCertificate && (
                            <div className="ml-6 mt-1 space-y-1">
                                {certificateMenu.map(
                                    ({ label, icon: Icon, to }) => (
                                        <NavLink
                                            key={label}
                                            to={to}
                                            className={({ isActive }) =>
                                                `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                                    ? 'bg-white/14 text-white'
                                                    : 'text-white/65 hover:bg-white/8 hover:text-white'
                                                }`
                                            }
                                        >
                                            <Icon size={16} />
                                            {label}
                                        </NavLink>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Transcript */}
                {showTranscript && (
                    <div>
                        <button
                            type="button"
                            onClick={() =>
                                setExpandedTranscript(!expandedTranscript)
                            }
                            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/65 hover:bg-white/8 hover:text-white transition-colors"
                        >
                            <FileText size={18} />

                            <span className="flex-1 text-left">
                                Transcript
                            </span>

                            <ChevronDown
                                size={16}
                                className={`transition-transform ${expandedTranscript ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {expandedTranscript && (
                            <div className="ml-6 mt-1 space-y-1">
                                {transcriptMenu
                                    .filter((item) => {
                                        // Department Authority only verifies.
                                        // Registrar can verify and process.
                                        if (
                                            role === 'authority' &&
                                            item.to.includes('/processing')
                                        ) {
                                            return false
                                        }

                                        return true
                                    })
                                    .map(
                                        ({
                                            label,
                                            icon: Icon,
                                            to,
                                        }) => (
                                            <NavLink
                                                key={label}
                                                to={to}
                                                className={({ isActive }) =>
                                                    `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                                        ? 'bg-white/14 text-white'
                                                        : 'text-white/65 hover:bg-white/8 hover:text-white'
                                                    }`
                                                }
                                            >
                                                <Icon size={16} />
                                                {label}
                                            </NavLink>
                                        )
                                    )}
                            </div>
                        )}
                    </div>
                )}

                {/* Grade Sheet */}
                {showGradeSheet && (
                    <div>
                        <button
                            type="button"
                            onClick={() =>
                                setExpandedGradeSheet(!expandedGradeSheet)
                            }
                            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/65 hover:bg-white/8 hover:text-white transition-colors"
                        >
                            <ClipboardList size={18} />

                            <span className="flex-1 text-left">
                                Grade Sheet
                            </span>

                            <ChevronDown
                                size={16}
                                className={`transition-transform ${expandedGradeSheet ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {expandedGradeSheet && (
                            <div className="ml-6 mt-1 space-y-1">
                                {gradeSheetMenu.map(
                                    ({ label, icon: Icon, to }) => (
                                        <NavLink
                                            key={label}
                                            to={to}
                                            className={({ isActive }) =>
                                                `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                                    ? 'bg-white/14 text-white'
                                                    : 'text-white/65 hover:bg-white/8 hover:text-white'
                                                }`
                                            }
                                        >
                                            <Icon size={16} />
                                            {label}
                                        </NavLink>
                                    )
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Document Generation */}
                {showDocumentGeneration && (
                    <div>
                        <button
                            type="button"
                            onClick={() =>
                                setExpandedDocumentGeneration(
                                    !expandedDocumentGeneration
                                )
                            }
                            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/65 hover:bg-white/8 hover:text-white transition-colors"
                        >
                            <FileOutput size={18} />

                            <span className="flex-1 text-left">
                                Document Generation
                            </span>

                            <ChevronDown
                                size={16}
                                className={`transition-transform ${expandedDocumentGeneration ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {expandedDocumentGeneration && (
                            <div className="ml-6 mt-1 space-y-1">

                                <NavLink
                                    to="/staff/document-generation"
                                    end
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <FileOutput size={16} />
                                    All Applications
                                </NavLink>

                                <NavLink
                                    to="/staff/document-generation/transcripts"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <FileText size={16} />
                                    Transcript Requests
                                </NavLink>

                                <NavLink
                                    to="/staff/document-generation/certificates"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <FileCheck2 size={16} />
                                    Certificate Requests
                                </NavLink>

                                <NavLink
                                    to="/staff/document-generation/grade-sheets"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <ClipboardList size={16} />
                                    Grade Sheet Requests
                                </NavLink>

                                <NavLink
                                    to="/staff/document-generation/generated"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <FileCheck2 size={16} />
                                    Generated Documents
                                </NavLink>
                            </div>
                        )}
                    </div>
                )}

                {/* Document Verification */}
                {showDocumentVerification && (
                    <div>
                        <button
                            type="button"
                            onClick={() =>
                                setExpandedDocumentVerification(
                                    !expandedDocumentVerification
                                )
                            }
                            className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/65 hover:bg-white/8 hover:text-white transition-colors"
                        >
                            <FileSearch size={18} />

                            <span className="flex-1 text-left">
                                Document Verification
                            </span>

                            <ChevronDown
                                size={16}
                                className={`transition-transform ${expandedDocumentVerification ? 'rotate-180' : ''
                                    }`}
                            />
                        </button>

                        {expandedDocumentVerification && (
                            <div className="ml-6 mt-1 space-y-1">

                                <NavLink
                                    to="/staff/document-verification/dashboard"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <Home size={16} />
                                    Dashboard
                                </NavLink>

                                <NavLink
                                    to="/staff/document-verification/transcripts"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <FileText size={16} />
                                    Transcript Requests
                                </NavLink>

                                <NavLink
                                    to="/staff/document-verification/certificates"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <FileCheck2 size={16} />
                                    Certificate Requests
                                </NavLink>

                                <NavLink
                                    to="/staff/document-verification/grade-sheets"
                                    className={({ isActive }) =>
                                        `w-full flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm font-bold transition-colors ${isActive
                                            ? 'bg-white/14 text-white'
                                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                                        }`
                                    }
                                >
                                    <ClipboardList size={16} />
                                    Grade Sheet Requests
                                </NavLink>
                            </div>
                        )}
                    </div>
                )}

                {/* Profile */}
                {showDocumentGeneration && (
                    <NavLink
                        to="/staff/document-generation/profile"
                        className={({ isActive }) =>
                            `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${isActive
                                ? 'bg-white/14 text-white'
                                : 'text-white/65 hover:bg-white/8 hover:text-white'
                            }`
                        }
                    >
                        <UserRound size={18} />
                        Profile
                    </NavLink>
                )}
                {showDocumentVerification && (
                    <NavLink
                        to="/staff/document-verification/profile"
                        className={({ isActive }) =>
                            `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${isActive
                                ? 'bg-white/14 text-white'
                                : 'text-white/65 hover:bg-white/8 hover:text-white'
                            }`
                        }
                    >
                        <UserRound size={18} />
                        Profile
                    </NavLink>
                )}

                {/* Notifications — available to everyone */}
                <NavLink
                    to="/staff/notifications"
                    className={({ isActive }) =>
                        `w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${isActive
                            ? 'bg-white/14 text-white'
                            : 'text-white/65 hover:bg-white/8 hover:text-white'
                        }`
                    }
                >
                    <Bell size={18} />
                    Notifications
                </NavLink>
            </nav>

            {/* Staff Profile */}
            <div className="pt-6 border-t border-white/10">
                <div className="px-3.5 py-3 rounded-xl">
                    <p className="text-sm font-bold text-white">
                        {staffUser?.name || 'Staff User'}
                    </p>

                    <p className="text-xs text-white/65 mt-1">
                        {staffRoleNames[role] || 'Staff'}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold text-white/65 hover:bg-white/8 hover:text-white transition-colors mt-2"
                >
                    <LogOut size={18} />
                    Logout
                </button>
            </div>
        </aside>
    )
}