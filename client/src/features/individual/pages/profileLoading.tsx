// src/pages/individual/profileLoading.tsx

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

type LoadingContextValue = {
  allLoaded: boolean
  setCardLoading: (id: string, loading: boolean) => void
}

const LoadingContext = createContext<LoadingContextValue | null>(null)

/** Hard cap — never show the skeleton longer than this. */
const MAX_SKELETON_MS = 8000

export function ProfileLoadingProvider({ children }: { children: ReactNode }) {
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set())
  const [hasResolved, setHasResolved] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  const setCardLoading = useCallback((id: string, loading: boolean) => {
    setLoadingIds((prev) => {
      const next = new Set(prev)
      if (loading) next.add(id)
      else next.delete(id)
      return next
    })

    if (!loading) {
      setHasResolved(true)
    }
  }, [])

  // Safety net — if a card never reports done, drop the skeleton
  // after MAX_SKELETON_MS so the user is never stuck.
  useEffect(() => {
    if (hasResolved) {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
      return
    }

    timeoutRef.current = window.setTimeout(() => {
      setHasResolved(true)
      setLoadingIds(new Set())
    }, MAX_SKELETON_MS)

    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }
    }
  }, [hasResolved])

  const value = useMemo<LoadingContextValue>(
    () => ({
      allLoaded: hasResolved && loadingIds.size === 0,
      setCardLoading,
    }),
    [hasResolved, loadingIds, setCardLoading],
  )

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  )
}

export function useProfileLoading() {
  const ctx = useContext(LoadingContext)
  if (!ctx) {
    throw new Error(
      'useProfileLoading must be used inside <ProfileLoadingProvider>.',
    )
  }
  return ctx
}

export function useRegisterCardLoading(id: string, isLoading: boolean) {
  const { setCardLoading } = useProfileLoading()

  useEffect(() => {
    setCardLoading(id, isLoading)
    return () => setCardLoading(id, false)
  }, [id, isLoading, setCardLoading])
}