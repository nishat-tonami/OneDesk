import { FileWarning } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import { getCurrentUser } from '../../services/session.js'
import { getMockRequests } from '../../services/mockRequestStore.js'
import { clearanceToRequestRow, getMyClearances } from '../../services/clearanceApi.js'
import { useApiData } from '../../hooks/useApiData.js'

export default function ActionRequired() {
  const navigate = useNavigate()
  const currentUser = getCurrentUser()

  const { data: clearances } = useApiData(getMyClearances, [])

  const storedRequests = getMockRequests().filter((request) => {
    const studentId = request.studentId || request.applicationData?.registrationNumber || ''
    return (
      request.documentType !== 'Clearance' &&
      String(studentId) === String(currentUser?.id || '') &&
      request.status === 'Edit Requested'
    )
  })

  // A clearance application a head returned to the student (Edit Request) needs the student's action.
  const clearanceRows = (clearances || [])
    .filter((application) => application.status === 'EDIT_REQUESTED')
    .map(clearanceToRequestRow)

  const requests = [...clearanceRows, ...storedRequests]

  return (
    <StudentPageShell title="Action Required">
      <section className="rounded-[24px] border border-[#E2EAF5] bg-white overflow-hidden">
        <div className="p-6 border-b border-[#EDF1F6]">
          <h2 className="text-xl font-black text-ink">Applications Requiring Your Action</h2>
          <p className="mt-1 text-sm text-muted">These applications were returned by officers for correction.</p>
        </div>

        {requests.length === 0 ? (
          <div className="py-16 text-center">
            <FileWarning className="mx-auto text-primary" />
            <p className="mt-4 font-extrabold text-ink">No action required</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#F7F9FC] text-[#50627A] text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Request ID</th>
                  <th className="px-6 py-4">Application Type</th>
                  <th className="px-6 py-4">Apply Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Current Stage</th>
                  <th className="px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((request) => (
                  <tr key={request.key || request.id} className="border-t border-[#EDF1F6]">
                    <td className="px-6 py-5 font-bold text-primary">{request.id}</td>
                    <td className="px-6 py-5 font-black text-ink">{request.documentType}</td>
                    <td className="px-6 py-5 text-muted">{request.applyDate || request.createdAt || '31 Aug 2026'}</td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1.5 rounded-full bg-[#EEF2F7] text-[#52647B] text-sm font-bold">
                        Edit Requested
                      </span>
                    </td>
                    <td className="px-6 py-5 font-semibold text-ink">{request.currentStage || 'Application Scrutiny'}</td>
                    <td className="px-6 py-5">
                      <button
                        onClick={() => navigate(request.detailsPath || `/student/requests/${request.id}`)}
                        className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-bold"
                      >
                        {request.documentType === 'Clearance' ? 'View & Resubmit' : 'Edit Application'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </StudentPageShell>
  )
}
