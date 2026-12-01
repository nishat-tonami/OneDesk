import { useCallback, useEffect, useState } from 'react'
import client from '../services/api/client.js'

// GET /api/applications/queue. The server decides which stages and department you see.
// Optional: { stage, documentType } with API enum values (e.g. 'CENTRAL_AUDIT', 'GRADE_SHEET').
export default function useStageQueue({ stage, documentType } = {}) {
    const [queues, setQueues] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [tick, setTick] = useState(0)

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        setError('')
        client
            .get('/applications/queue', { params: { stage, documentType } }) // undefined params are dropped
            .then(({ data }) => { if (!cancelled) setQueues(data.queues) })
            .catch((err) => {
                if (!cancelled) setError(err.response?.data?.message ?? 'Could not load the queue.')
            })
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }   // ignore a slow response after the page/filter changed
    }, [stage, documentType, tick])

    const refetch = useCallback(() => setTick((t) => t + 1), [])

    return {
        queues,
        applications: queues.flatMap((q) => q.applications),
        actions: queues[0]?.actions ?? [],   // buttons the server allows (single-stage pages)
        loading,
        error,
        refetch,
    }
}