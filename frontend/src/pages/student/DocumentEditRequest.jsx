import { useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import StudentPageShell from '../../components/student/StudentPageShell.jsx'
import { getMockRequests } from '../../services/mockRequestStore.js'

export default function DocumentEditRequest() {
  const navigate = useNavigate()
  const { requestId } = useParams()

  const [files, setFiles] = useState({
    certificate: 'mock_certificate_scan_2022831052.pdf',
    gradesheet: 'mock_gradesheet_scan_2022831052.pdf',
    nomineeId: 'Demo_Nominee_ID_Card.pdf',
    nomineeApplication: 'Demo_Nominee_Application_With_Signatures.pdf',
  })

  const replaceFile = (key, e) => {
    if (e.target.files[0]) setFiles({...files, [key]: e.target.files[0].name})
  }

  const removeFile = (key) => setFiles({...files, [key]: null})

  const handleSubmitCorrection = () => {
    const allRequests = getMockRequests()

    const updatedRequests = allRequests.map((request) =>
      request.id === requestId
        ? {
            ...request,
            status: 'In Progress',
            currentStage: 'Application Scrutiny',
            currentRole: 'Application Scrutiny Officer',
            editRequestStatus: 'Resubmitted',
          }
        : request,
    )

    localStorage.setItem('onedesk_demo_requests', JSON.stringify(updatedRequests))
    navigate('/student/requests')
  }

  return (
    <StudentPageShell title="Edit Application">
      <div className="space-y-6">
        <button onClick={()=>navigate(-1)} className="text-primary font-bold">← Back</button>

        <Section title="Officer's Reason">
          <div className="md:col-span-3 rounded-xl bg-gray-50 border p-4 text-gray-700 font-medium">
            Please upload a clearer nominee ID document and attach the signed nominee application PDF.
          </div>
        </Section>

        <Section title="Personal Information">
          <ReadOnly label="Name" value="NISHAT ANJUM TONAMI"/>
          <ReadOnly label="Father Name" value="KAYS AHMED"/>
          <ReadOnly label="Mother Name" value="JESMIN SULTANA"/>
          <Edit label="Email" value="nishat.tonami121@gmail.com"/>
          <Edit label="Phone" value="+880 1XXXXXXXXX"/>
          <Edit label="Nationality" value="Bangladeshi"/>
          <Edit label="Present Address" value="Antorongo 41/2, North Kazitula, Sylhet"/>
          <Edit label="Permanent Address" value="Antorongo 41/2, North Kazitula, Sylhet"/>
        </Section>

        <Section title="Academic Information">
          <ReadOnly label="Registration Number" value="2022831052"/>
          <ReadOnly label="Session" value="2022-2023"/>
          <ReadOnly label="Degree" value="Bachelor of Science (Engineering)"/>
          <ReadOnly label="School" value="Institute of Information and Communication Technology"/>
          <ReadOnly label="Department Code" value="SWE"/>
        </Section>

        <Section title="Required Attachments">
          <DocumentUpload label="Certificate Scan Copy" file={files.certificate} onChange={e=>replaceFile('certificate',e)} onDelete={()=>removeFile('certificate')}/>
          <DocumentUpload label="Gradesheet Scan Copy" file={files.gradesheet} onChange={e=>replaceFile('gradesheet',e)} onDelete={()=>removeFile('gradesheet')}/>
          <ProfileFile label="Photo" image="/user.png" file="user.png" value="Saved Photo"/>
          <ProfileFile label="Signature" image="/signature.jpg" file="signature.jpeg" value="Saved Signature"/>
        </Section>

        <Section title="Nominee Information">
          <Edit label="Nominee Name" value="Md. Karim Rahman"/>
          <Edit label="Nominee Phone" value="01700000000"/>
          <Edit label="Nominee Email" value="karim@example.com"/>
          <ExistingImageUpload label="Nominee Photo" image="/Demo/nominee.jpg" file="nominee.jpg"/>
          <ReadOnly label="ID document type" value="Student ID"/>
          <DocumentUpload label="ID document file" file={files.nomineeId} onChange={e=>replaceFile('nomineeId',e)} onDelete={()=>removeFile('nomineeId')}/>
          <DocumentUpload label="Signed Nominee Application file" file={files.nomineeApplication} onChange={e=>replaceFile('nomineeApplication',e)} onDelete={()=>removeFile('nomineeApplication')}/>
        </Section>
        <button onClick={handleSubmitCorrection} className="px-6 py-3 rounded-xl bg-primary text-white font-bold">Submit Correction</button>
      </div>
    </StudentPageShell>
  )
}

function Section({title,children}){return <section className="rounded-2xl border bg-white p-6"><h2 className="text-xl font-black mb-5">{title}</h2><div className="grid grid-cols-1 md:grid-cols-3 gap-5">{children}</div></section>}
function ReadOnly({label,value}){return <div><label className="block font-bold mb-2">{label}</label><input className="w-full rounded-xl border px-4 py-3 bg-gray-50" value={value} readOnly/></div>}
function Edit({label,value}){return <div><label className="block font-bold mb-2">{label}</label><input className="w-full rounded-xl border px-4 py-3" defaultValue={value}/></div>}

function DocumentUpload({label,file,onChange,onDelete}){
 return <div>
  <label className="block font-bold mb-2">{label}</label>
  {file ? <div className="rounded-xl border border-blue-200 bg-gray-50 p-4">
    <div className="flex justify-between items-center mb-3">
      <span className="font-medium truncate">{file}</span>
      <button onClick={onDelete} className="text-red-600 font-bold">🗑</button>
    </div>
    <iframe title={file} src={file.endsWith('.pdf') ? `/Demo/${file}` : ''} className="w-full h-32 border rounded mb-3"/>
    <label className="inline-flex items-center cursor-pointer rounded-lg bg-gray-700 text-white px-4 py-2 font-semibold">
      Choose New File
      <input type="file" accept="application/pdf" onChange={onChange} className="hidden"/>
    </label>
  </div>:
  <div className="rounded-xl border border-dashed border-blue-200 px-5 py-5 text-center">
    <label className="cursor-pointer text-blue-600 font-semibold">
      Drag and drop files here, or click to select files
      <input type="file" accept="application/pdf" onChange={onChange} className="hidden"/>
    </label>
  </div>}
 </div>
}

function ExistingImageUpload({label,image,file}){return <div><label className="block font-bold mb-2">{label}</label><div className="rounded-xl border px-5 py-4 flex items-center gap-3"><img src={image} className="h-12 w-12 rounded-full object-cover"/><span>{file}</span></div></div>}
function ProfileFile({label,image,file,value}){return <div><label className="block font-bold mb-2">{label}</label><div className="flex items-center gap-3 rounded-xl border bg-gray-50 px-5 py-4"><img src={image} className="h-12 w-12 object-contain"/><div><p className="font-bold">{value}</p><p className="text-sm text-gray-500">{file}</p></div></div></div>}
