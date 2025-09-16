import { useCallback, useEffect, useState } from 'react'

const RECENT_TAGS_KEY = 'recent-tags'
const MAX_RECENT_TAGS = 50

export function useRecentTags() {
  const [recentTags, setRecentTags] = useState<string[]>([])

  // Load recent tags from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(RECENT_TAGS_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setRecentTags(parsed)
        }
      }
    } catch (error) {
      console.warn('Failed to load recent tags from localStorage:', error)
    }
  }, [])

  // Save recent tags to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(RECENT_TAGS_KEY, JSON.stringify(recentTags))
    } catch (error) {
      console.warn('Failed to save recent tags to localStorage:', error)
    }
  }, [recentTags])

  const addRecentTag = useCallback((tag: string) => {
    const trimmedTag = tag.trim()
    if (trimmedTag) {
      setRecentTags((prev) => {
        // Remove if already exists and add to beginning
        const filtered = prev.filter((t) => t !== trimmedTag)
        return [trimmedTag, ...filtered].slice(0, MAX_RECENT_TAGS)
      })
    }
  }, [])

  const addRecentTags = useCallback((tags: string[]) => {
    const trimmedTags = tags.map((tag) => tag.trim()).filter((tag) => tag)
    if (trimmedTags.length > 0) {
      setRecentTags((prev) => {
        // Remove duplicates and add new tags to beginning
        const filtered = prev.filter((t) => !trimmedTags.includes(t))
        return [...trimmedTags, ...filtered].slice(0, MAX_RECENT_TAGS)
      })
    }
  }, [])

  const clearRecentTags = useCallback(() => {
    setRecentTags([])
  }, [])

  return {
    recentTags,
    addRecentTag,
    addRecentTags,
    clearRecentTags
  }
}
