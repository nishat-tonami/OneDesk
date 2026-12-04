import { Upload } from 'lucide-react'

export function SectionTitle({ children }) {
    return <h2 className="text-xl font-black text-ink">{children}</h2>
}

export function SectionDivider() {
    return <div className="my-7 border-t border-[#DDE4EC]" />
}

export function Field({ label, required, children }) {
    return (
        <label className="block">
            <span className="text-sm sm:text-base font-semibold text-ink">
                {label} {required && <span className="text-[#E32643]">*</span>}
            </span>
            <div className="mt-2">{children}</div>
        </label>
    )
}

// Shows the student's previous upload when there is one; picking a file replaces it.
export function AttachmentField({ label, required, accept, previous, file, onChange, note }) {
    const inputId = `upload-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    const reusing = !file && previous

    return (
        <div>
            <p className="text-sm sm:text-base font-semibold text-ink">
                {label} {required && <span className="text-[#E32643]">*</span>}
            </p>
            <div className="mt-2 min-h-[66px] border border-dashed border-[#CAD6E5] rounded-lg bg-white px-4 py-3 flex items-center gap-3">
                <span className="w-9 h-9 rounded-lg bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Upload size={17} />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-[#607089]">
                    {file ? file.name : reusing ? `Previously submitted: ${previous.fileName}` : 'No file selected'}
                </span>
                <label htmlFor={inputId} className="shrink-0 cursor-pointer text-xs font-extrabold text-primary hover:underline">
                    {file || reusing ? 'Change' : 'Choose file'}
                </label>
                {file && previous && (
                    <button type="button" onClick={() => onChange(null)} className="shrink-0 text-xs font-extrabold text-muted hover:underline">
                        Use previous
                    </button>
                )}
                <input
                    id={inputId}
                    type="file"
                    accept={accept}
                    required={required && !file && !previous}
                    onChange={(event) => {
                        onChange(event.target.files?.[0] ?? null)
                        event.target.value = ''   // lets the same file be picked again after "Use previous"
                    }}
                    className="sr-only"
                />
            </div>
            {note && <p className="mt-2 text-xs sm:text-sm italic leading-5 text-[#65758B]">Note: {note}</p>}
        </div>
    )
}

export function ToggleButton({ selected, onClick, children }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`min-w-[76px] px-4 py-2 rounded-lg text-xs font-extrabold transition-colors ${selected ? 'bg-primary text-white shadow-sm' : 'bg-transparent text-[#607089] hover:text-primary'
                }`}
        >
            {children}
        </button>
    )
}

export function SummaryItem({ label, value }) {
    return (
        <div>
            <p className="text-xs font-bold uppercase tracking-[0.07em] text-[#8A96A5]">{label}</p>
            <p className="mt-1 text-sm font-bold text-ink break-words">{value || '—'}</p>
        </div>
    )
}