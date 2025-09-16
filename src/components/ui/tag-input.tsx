import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { Check, X, Edit2, Trash2 } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'

interface TagInputProps {
  value: string[]
  onChange: (tags: string[]) => void
  placeholder?: string
  className?: string
  maxTags?: number
  suggestions?: string[]
  recentTags?: string[]
  disabled?: boolean
  onEditTag?: (oldTag: string, newTag: string) => void
  onDeleteTag?: (tag: string) => void
}

export function TagInput({
  value = [],
  onChange,
  placeholder = "Add tags...",
  className,
  maxTags = 10,
  suggestions = [],
  recentTags = [],
  disabled = false,
  onEditTag,
  onDeleteTag
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('')
  const [open, setOpen] = useState(false)
  const [editingTag, setEditingTag] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Combine base suggestions with recent tags, prioritizing recent tags
  const allSuggestions = [...new Set([...recentTags, ...suggestions])]
  
  // Filter suggestions based on current input and existing tags
  const filteredSuggestions = allSuggestions.filter(
    suggestion => 
      suggestion.toLowerCase().includes(inputValue.toLowerCase()) &&
      !value.includes(suggestion)
  )

  const handleAddTag = (tag: string) => {
    const trimmedTag = tag.trim()
    if (trimmedTag && !value.includes(trimmedTag) && value.length < maxTags) {
      onChange([...value, trimmedTag])
      setInputValue('')
      setOpen(false)
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(value.filter(tag => tag !== tagToRemove))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (inputValue.trim()) {
        handleAddTag(inputValue)
      }
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      // Remove last tag when backspace is pressed on empty input
      handleRemoveTag(value[value.length - 1])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setInputValue(newValue)
    
    // Open dropdown when user starts typing
    if (newValue.length > 0) {
      setOpen(true)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleAddTag(suggestion)
  }

  const handleEditTag = (tag: string) => {
    setEditingTag(tag)
    setEditValue(tag)
  }

  const handleSaveEdit = () => {
    if (editingTag && editValue.trim() && editValue !== editingTag) {
      // Update the tag in the current value
      const newTags = value.map(tag => tag === editingTag ? editValue.trim() : tag)
      onChange(newTags)
      
      // Call the edit callback if provided
      onEditTag?.(editingTag, editValue.trim())
    }
    setEditingTag(null)
    setEditValue('')
  }

  const handleCancelEdit = () => {
    setEditingTag(null)
    setEditValue('')
  }

  const handleDeleteTag = (tag: string) => {
    // Remove from current value
    const newTags = value.filter(t => t !== tag)
    onChange(newTags)
    
    // Call the delete callback if provided
    onDeleteTag?.(tag)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "flex flex-wrap gap-1 min-h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
          "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        {/* Display existing tags */}
        {value.map((tag, index) => (
          <Badge
            key={index}
            variant="secondary"
            className="flex items-center gap-1 px-2 py-1 text-xs"
          >
            {editingTag === tag ? (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSaveEdit()
                  } else if (e.key === 'Escape') {
                    handleCancelEdit()
                  }
                }}
                onBlur={handleSaveEdit}
                className="bg-transparent outline-none text-xs min-w-[60px]"
                autoFocus
              />
            ) : (
              <>
                {tag}
                <div className="flex items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-blue-100 hover:text-blue-600"
                    onClick={() => handleEditTag(tag)}
                    disabled={disabled}
                  >
                    <Edit2 className="h-3 w-3" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => handleRemoveTag(tag)}
                    disabled={disabled}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </>
            )}
          </Badge>
        ))}

        {/* Input field */}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setOpen(true)}
              placeholder={value.length === 0 ? placeholder : ""}
              disabled={disabled || value.length >= maxTags}
              className="flex-1 min-w-[120px] bg-transparent outline-none placeholder:text-muted-foreground"
            />
          </PopoverTrigger>
          
          {open && filteredSuggestions.length > 0 && (
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
              <Command>
                <CommandList>
                  <CommandEmpty>No suggestions found.</CommandEmpty>
                  <CommandGroup>
                    {filteredSuggestions.slice(0, 10).map((suggestion, index) => (
                      <CommandItem
                        key={index}
                        value={suggestion}
                        onSelect={() => handleSuggestionClick(suggestion)}
                        className="cursor-pointer flex items-center justify-between group"
                      >
                        <div className="flex items-center">
                          <Check className={cn(
                            "mr-2 h-4 w-4",
                            value.includes(suggestion) ? "opacity-100" : "opacity-0"
                          )} />
                          {suggestion}
                        </div>
                        
                        {/* Show edit/delete buttons for recent tags */}
                        {recentTags.includes(suggestion) && (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 hover:bg-blue-100 hover:text-blue-600"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEditTag(suggestion)
                              }}
                            >
                              <Edit2 className="h-3 w-3" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0 hover:bg-destructive hover:text-destructive-foreground"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteTag(suggestion)
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          )}
        </Popover>
      </div>
      
      {/* Helper text */}
      <div className="text-xs text-muted-foreground mt-1">
        {value.length}/{maxTags} tags • Press Enter or comma to add
      </div>
    </div>
  )
}
