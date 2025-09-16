import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { X, Edit3, Edit2, Trash2 } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import TagEditModal from '../components/TagEditModal'
import TagDeleteModal from '../components/TagDeleteModal'

interface Tag {
  name: string
  color: string
}

interface TagsPreferencesStepProps {
  selectedTags: Tag[]
  setSelectedTags: (tags: Tag[]) => void
  customTags: Tag[]
  setCustomTags: (tags: Tag[]) => void
  newTagName: string
  setNewTagName: (name: string) => void
  newTagColor: string
  setNewTagColor: (color: string) => void
  showColorPicker: boolean
  setShowColorPicker: (show: boolean) => void
  showTagSuggestions: boolean
  setShowTagSuggestions: (show: boolean) => void
  hue: number
  setHue: (hue: number) => void
  saturation: number
  setSaturation: (saturation: number) => void
  lightness: number
  setLightness: (lightness: number) => void
  opacity: number
  setOpacity: (opacity: number) => void
  onNext: () => void
  onPrev: () => void
}

export default function TagsPreferencesStep({
  selectedTags,
  setSelectedTags,
  customTags,
  setCustomTags,
  newTagName,
  setNewTagName,
  newTagColor,
  setNewTagColor,
  showColorPicker,
  setShowColorPicker,
  showTagSuggestions,
  setShowTagSuggestions,
  hue,
  setHue,
  saturation,
  setSaturation,
  lightness,
  setLightness,
  opacity,
  setOpacity,
  onNext,
  onPrev
}: TagsPreferencesStepProps) {
  const [editingTag, setEditingTag] = useState<Tag | null>(null)
  const [editTagName, setEditTagName] = useState('')
  const [editTagColor, setEditTagColor] = useState('#0051FE')
  const [tagToDelete, setTagToDelete] = useState<Tag | null>(null)
  const [tagNameError, setTagNameError] = useState('')
  const { toast } = useToast()

  const suggestedTags = [
    { name: 'Urgent', color: '#EF4444' },
    { name: 'Regular', color: '#10B981' },
    { name: 'Maintenance', color: '#3B82F6' },
    { name: 'Emergency', color: '#F59E0B' },
    { name: 'Installation', color: '#8B5CF6' },
    { name: 'Repair', color: '#EC4899' }
  ]

  const allAvailableTags = [...suggestedTags, ...customTags]

  const addCustomTag = () => {
    console.log('addCustomTag called with:', newTagName)
    
    if (!newTagName.trim()) {
      toast({
        title: "Empty Tag",
        description: "Please enter a tag name!",
        variant: "destructive",
      })
      return
    }
    
    const trimmedName = newTagName.trim()
    console.log('trimmedName:', trimmedName)
    console.log('customTags:', customTags)
    setTagNameError('') // Clear previous errors
    
    // Check if tag exists in custom tags
    const customTagExists = customTags.some(tag => tag.name.toLowerCase() === trimmedName.toLowerCase())
    console.log('customTagExists:', customTagExists)
    
    // Check if tag exists in suggested tags
    const suggestedTagExists = suggestedTags.some(tag => tag.name.toLowerCase() === trimmedName.toLowerCase())
    console.log('suggestedTagExists:', suggestedTagExists)
    
    if (customTagExists) {
      console.log('Duplicate found in custom tags')
      toast({
        title: "Duplicate Tag",
        description: `Tag "${trimmedName}" already exists in your custom tags!`,
        variant: "destructive",
      })
      setNewTagName('') // Clear the input
      return
    }
    
    if (suggestedTagExists) {
      console.log('Duplicate found in suggested tags')
      toast({
        title: "Duplicate Tag",
        description: `Tag "${trimmedName}" already exists in suggested tags!`,
        variant: "destructive",
      })
      setNewTagName('') // Clear the input
      return
    }
    
    const newTag = { name: trimmedName, color: newTagColor }
    setCustomTags([...customTags, newTag])
    setNewTagName('')
    setShowColorPicker(false)
    setTagNameError('')
    
    // Show success toast
    toast({
      title: "Tag Added",
      description: `Tag "${trimmedName}" has been added successfully!`,
      variant: "default",
    })
  }

  const toggleTagSelection = (tag: Tag) => {
    const isSelected = selectedTags.some(selectedTag => selectedTag.name === tag.name)
    if (isSelected) {
      setSelectedTags(selectedTags.filter(selectedTag => selectedTag.name !== tag.name))
      toast({
        title: "Tag Removed",
        description: `Tag "${tag.name}" has been removed from selection!`,
        variant: "default",
      })
    } else {
      setSelectedTags([...selectedTags, tag])
      toast({
        title: "Tag Selected",
        description: `Tag "${tag.name}" has been added to selection!`,
        variant: "default",
      })
    }
  }

  const removeSelectedTag = (tagName: string) => {
    setSelectedTags(selectedTags.filter(tag => tag.name !== tagName))
    toast({
      title: "Tag Removed",
      description: `Tag "${tagName}" has been removed from selection!`,
      variant: "default",
    })
  }

  const isTagSelected = (tagName: string) => {
    return selectedTags.some(tag => tag.name === tagName)
  }

  const startEditingTag = (tag: Tag) => {
    setEditingTag(tag)
    setEditTagName(tag.name)
    setEditTagColor(tag.color)
  }

  const saveEditedTag = () => {
    if (!editingTag || !editTagName.trim()) return
    
    const trimmedName = editTagName.trim()
    
    // Check if the new name already exists (excluding the current tag being edited)
    const customTagExists = customTags.some(tag => 
      tag.name.toLowerCase() === trimmedName.toLowerCase() && tag.name !== editingTag.name
    )
    
    const suggestedTagExists = suggestedTags.some(tag => 
      tag.name.toLowerCase() === trimmedName.toLowerCase()
    )
    
    if (customTagExists) {
      toast({
        title: "Duplicate Tag",
        description: `Tag "${trimmedName}" already exists in your custom tags!`,
        variant: "destructive",
      })
      return
    }
    
    if (suggestedTagExists) {
      toast({
        title: "Duplicate Tag",
        description: `Tag "${trimmedName}" already exists in suggested tags!`,
        variant: "destructive",
      })
      return
    }
    
    // Update custom tags
    const updatedCustomTags = customTags.map(tag => 
      tag.name === editingTag.name ? { name: trimmedName, color: editTagColor } : tag
    )
    setCustomTags(updatedCustomTags)
    
    // Update selected tags if this tag is selected
    const updatedSelectedTags = selectedTags.map(tag => 
      tag.name === editingTag.name ? { name: trimmedName, color: editTagColor } : tag
    )
    setSelectedTags(updatedSelectedTags)
    
    setEditingTag(null)
    setEditTagName('')
    setEditTagColor('#0051FE')
    
    // Show success toast
    toast({
      title: "Tag Updated",
      description: `Tag has been updated to "${trimmedName}" successfully!`,
      variant: "default",
    })
  }

  const cancelEditingTag = () => {
    setEditingTag(null)
    setEditTagName('')
    setEditTagColor('#0051FE')
  }

  const confirmDeleteTag = (tag: Tag) => {
    setTagToDelete(tag)
  }

  const deleteTag = () => {
    if (!tagToDelete) return
    
    const tagName = tagToDelete.name
    
    // Remove from custom tags
    setCustomTags(customTags.filter(tag => tag.name !== tagToDelete.name))
    
    // Remove from selected tags if selected
    setSelectedTags(selectedTags.filter(tag => tag.name !== tagToDelete.name))
    
    setTagToDelete(null)
    
    // Show success toast
    toast({
      title: "Tag Deleted",
      description: `Tag "${tagName}" has been deleted successfully!`,
      variant: "default",
    })
  }

  const cancelDeleteTag = () => {
    setTagToDelete(null)
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tags & Preferences</h2>
        <p className="text-gray-600">Add tags to categorize and organize this job</p>
      </div>

      <div className="space-y-6">
        {/* Selected Tags Display */}
        {selectedTags.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">Selected Tags</div>
            <div className="flex flex-wrap gap-2">
              {selectedTags.map((tag, index) => (
                <Badge 
                  key={index}
                  className="px-3 py-1 text-xs rounded-full flex items-center gap-1"
                  style={{ backgroundColor: tag.color, color: 'white' }}
                >
                  {tag.name}
                  <X 
                    size={12} 
                    className="cursor-pointer hover:bg-white/20 rounded" 
                    onClick={() => removeSelectedTag(tag.name)}
                  />
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Available Tags Selection */}
        <div className="space-y-2">
          <div className="text-sm font-medium text-gray-700">Select Tags</div>
          <div className="flex flex-wrap gap-2">
            {allAvailableTags.map((tag, index) => (
              <div key={index} className="relative group">
                <button
                  type="button"
                  className={`px-3 py-1 text-xs rounded-full border-2 transition-all ${
                    isTagSelected(tag.name) 
                      ? 'border-gray-800 shadow-md' 
                      : 'border-gray-200 hover:border-gray-400'
                  }`}
                  style={{ 
                    backgroundColor: isTagSelected(tag.name) ? tag.color : 'white',
                    color: isTagSelected(tag.name) ? 'white' : tag.color
                  }}
                  onClick={() => toggleTagSelection(tag)}
                >
                  {tag.name}
                </button>
                
                {/* Show edit/delete buttons for custom tags only */}
                {customTags.includes(tag) && (
                  <div className="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors shadow-md"
                      onClick={(e) => {
                        e.stopPropagation()
                        startEditingTag(tag)
                      }}
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      type="button"
                      className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors shadow-md"
                      onClick={(e) => {
                        e.stopPropagation()
                        confirmDeleteTag(tag)
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Add New Custom Tag Section */}
        <div className="space-y-3">
          <div className="text-sm font-medium text-gray-700">Add New Custom Tag</div>
          <div className="space-y-2">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  placeholder="Enter Tag e.g. 'Urgent'"
                  value={newTagName}
                  onChange={(e) => {
                    setNewTagName(e.target.value)
                    setTagNameError('') // Clear error when typing
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addCustomTag()
                    }
                  }}
                  className={`pr-8 ${tagNameError ? 'border-red-500' : ''}`}
                />
                <Edit3 size={16} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
              <Button
                type="button"
                onClick={addCustomTag}
                disabled={!newTagName.trim()}
                className="px-4"
              >
                Add Tag
              </Button>
            </div>
            {tagNameError && (
              <p className="text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200">
                {tagNameError}
              </p>
            )}
          </div>

          {/* Color Picker */}
          <div className="flex items-center gap-2">
            <div className="text-sm font-medium text-gray-700">Color:</div>
            <div
              className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
              style={{ backgroundColor: newTagColor }}
              onClick={() => setShowColorPicker(!showColorPicker)}
            />
            <input
              type="text"
              value={newTagColor.toUpperCase()}
              onChange={(e) => {
                const hex = e.target.value
                if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                  setNewTagColor(hex)
                }
              }}
              className="w-20 px-2 py-1 text-xs border border-gray-300 rounded"
            />
          </div>

          {/* Advanced Color Picker */}
          {showColorPicker && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-4">
              <div className="text-sm font-medium">Advanced Color Picker</div>
              
              {/* Color Square */}
              <div className="relative">
                <div
                  className="w-full h-32 rounded border border-gray-300 cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, hsl(${hue}, 100%, 50%), transparent), linear-gradient(to top, black, transparent)`
                  }}
                  onMouseDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect()
                    const x = e.clientX - rect.left
                    const y = e.clientY - rect.top
                    const newSaturation = Math.round((x / rect.width) * 100)
                    const newLightness = Math.round(100 - (y / rect.height) * 100)
                    setSaturation(Math.max(0, Math.min(100, newSaturation)))
                    setLightness(Math.max(0, Math.min(100, newLightness)))
                  }}
                >
                  {/* Color Selector Circle */}
                  <div
                    className="absolute w-4 h-4 border-2 border-white rounded-full shadow-lg pointer-events-none"
                    style={{
                      left: `${saturation}%`,
                      top: `${100 - lightness}%`,
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: `hsl(${hue}, ${saturation}%, ${lightness}%)`
                    }}
                  />
                </div>
              </div>

              {/* Hue Slider */}
              <div className="space-y-2">
                <div className="text-xs font-medium">Hue</div>
                <div className="relative">
                  <div 
                    className="w-full h-6 rounded border border-gray-300 cursor-pointer"
                    style={{
                      background: 'linear-gradient(to right, #ff0000 0%, #ffff00 16.66%, #00ff00 33.33%, #00ffff 50%, #0000ff 66.66%, #ff00ff 83.33%, #ff0000 100%)'
                    }}
                    onMouseDown={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect()
                      const x = e.clientX - rect.left
                      const newHue = Math.round((x / rect.width) * 360)
                      setHue(Math.max(0, Math.min(360, newHue)))
                    }}
                  >
                    <div
                      className="absolute w-4 h-4 border-2 border-white rounded-full shadow-lg pointer-events-none"
                      style={{
                        left: `${(hue / 360) * 100}%`,
                        top: '50%',
                        transform: 'translate(-50%, -50%)',
                        backgroundColor: `hsl(${hue}, 100%, 50%)`
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Color Value Inputs */}
              <div className="flex gap-2 items-center">
                <div className="text-xs font-medium">Hex:</div>
                <input
                  type="text"
                  value={newTagColor.toUpperCase()}
                  onChange={(e) => {
                    const hex = e.target.value
                    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                      setNewTagColor(hex)
                    }
                  }}
                  className="w-20 px-2 py-1 text-xs border border-gray-300 rounded"
                />
                <div className="text-xs font-medium ml-2">Opacity:</div>
                <input
                  type="text"
                  value={`${opacity}%`}
                  onChange={(e) => {
                    const value = parseInt(e.target.value.replace('%', ''))
                    if (!isNaN(value) && value >= 0 && value <= 100) {
                      setOpacity(value)
                    }
                  }}
                  className="w-16 px-2 py-1 text-xs border border-gray-300 rounded"
                />
              </div>

              {/* Quick Color Presets */}
              <div className="space-y-2">
                <div className="text-xs font-medium">Quick Colors</div>
                <div className="flex gap-2">
                  {['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#6B7280', '#000000'].map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`w-6 h-6 rounded border-2 ${newTagColor === color ? 'border-gray-800' : 'border-gray-300'}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewTagColor(color)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onPrev}>
          Previous
        </Button>
        <Button onClick={onNext}>
          Next: Service Details
        </Button>
      </div>

      {/* Edit Tag Modal */}
      <TagEditModal
        editingTag={editingTag}
        editTagName={editTagName}
        setEditTagName={setEditTagName}
        editTagColor={editTagColor}
        setEditTagColor={setEditTagColor}
        onSave={saveEditedTag}
        onCancel={cancelEditingTag}
      />

      {/* Delete Confirmation Modal */}
      <TagDeleteModal
        tagToDelete={tagToDelete}
        onConfirm={deleteTag}
        onCancel={cancelDeleteTag}
      />
    </div>
  )
}
