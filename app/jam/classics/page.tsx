"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function ClassicsRedirect() {
  const router = useRouter()
  useEffect(() => {
    router.replace(`/jam/progressions?view=classics${window.location.hash}`)
  }, [router])
  return <p className="text-purple-200">Opening Ideas...</p>
}
