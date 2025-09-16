import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useEvent } from '@/hooks'
import { OPEN_CREATE_JOB_MODAL } from '@/features/job/events/job.events'
import api from '@/lib/axios'
import AddClientModal from '@/components/clients/AddClientModal'
import { Badge } from '@/components/ui/badge'
import { X, Plus, Edit3, Edit2, Trash2 } from 'lucide-react'

const steps = [
  'Select Client',
  'Tags & Preferences',
  'Service Details',
  'Assign Contractors (Priority List)',
  'Invoice Summary'
]

export default function CreateJobModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const { on } = useEvent()

  // Clients state
  const [clients, setClients] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [isLoadingClients, setIsLoadingClients] = useState(false)
  const [addClientOpen, setAddClientOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<any>(null)

  // Tags state
  const [selectedTags, setSelectedTags] = useState<Array<{name: string, color: string}>>([])
  const [customTags, setCustomTags] = useState<Array<{name: string, color: string}>>([])
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#0051FE')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showTagSuggestions, setShowTagSuggestions] = useState(false)
  const [editingTag, setEditingTag] = useState<{name: string, color: string} | null>(null)
  const [editTagName, setEditTagName] = useState('')
  const [editTagColor, setEditTagColor] = useState('#0051FE')
  const [tagToDelete, setTagToDelete] = useState<{name: string, color: string} | null>(null)
  
  // Advanced color picker state
  const [hue, setHue] = useState(220)
  const [saturation, setSaturation] = useState(100)
  const [lightness, setLightness] = useState(50)
  const [opacity, setOpacity] = useState(100)

  const suggestedTags = [
    { name: 'Urgent', color: '#EF4444' },
    { name: 'Regular', color: '#10B981' },
    { name: 'Maintenance', color: '#F59E0B' },
    { name: 'Emergency', color: '#8B5CF6' },
    { name: 'High Priority', color: '#DC2626' },
    { name: 'Low Priority', color: '#6B7280' }
  ]

  // Combine suggested and custom tags
  const allAvailableTags = [...suggestedTags, ...customTags]

  const filteredClients = useMemo(() => {
    if (!search) return clients
    const q = search.toLowerCase()
    return clients.filter((c) =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').toLowerCase().includes(q) ||
      (c.address || '').toLowerCase().includes(q)
    )
  }, [clients, search])

  const loadClients = async () => {
    setIsLoadingClients(true)
    try {
      const res = await api.get('/clients')
      setClients(res.data?.data || [])
    } catch (e) {
      console.error('Failed to load clients', e)
    } finally {
      setIsLoadingClients(false)
    }
  }

  useEffect(() => {
    return on(OPEN_CREATE_JOB_MODAL, () => {
      setStep(0)
      setOpen(true)
      loadClients()
    })
  }, [on])

  const handleClientAdded = async () => {
    await loadClients()
  }

  const handleClientSelect = (client: any) => {
    setSelectedClient(client)
  }

  // Convert HSL to Hex
  const hslToHex = (h: number, s: number, l: number) => {
    h = h / 360
    s = s / 100
    l = l / 100

    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1
      if (t > 1) t -= 1
      if (t < 1/6) return p + (q - p) * 6 * t
      if (t < 1/2) return q
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6
      return p
    }

    let r, g, b

    if (s === 0) {
      r = g = b = l
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s
      const p = 2 * l - q
      r = hue2rgb(p, q, h + 1/3)
      g = hue2rgb(p, q, h)
      b = hue2rgb(p, q, h - 1/3)
    }

    const toHex = (c: number) => {
      const hex = Math.round(c * 255).toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
  }

  // Update color when HSL values change
  useEffect(() => {
    const hexColor = hslToHex(hue, saturation, lightness)
    setNewTagColor(hexColor)
  }, [hue, saturation, lightness])

  const addCustomTag = () => {
    if (!newTagName.trim()) return
    const tagExists = customTags.some(tag => tag.name.toLowerCase() === newTagName.toLowerCase())
    if (tagExists) return
    
    const newTag = { name: newTagName.trim(), color: newTagColor }
    setCustomTags([...customTags, newTag])
    setNewTagName('')
    setShowColorPicker(false)
  }

  const toggleTagSelection = (tag: {name: string, color: string}) => {
    const isSelected = selectedTags.some(selectedTag => selectedTag.name === tag.name)
    if (isSelected) {
      setSelectedTags(selectedTags.filter(selectedTag => selectedTag.name !== tag.name))
    } else {
      setSelectedTags([...selectedTags, tag])
    }
  }

  const removeSelectedTag = (tagName: string) => {
    setSelectedTags(selectedTags.filter(tag => tag.name !== tagName))
  }

  const isTagSelected = (tagName: string) => {
    return selectedTags.some(tag => tag.name === tagName)
  }

  const startEditingTag = (tag: {name: string, color: string}) => {
    setEditingTag(tag)
    setEditTagName(tag.name)
    setEditTagColor(tag.color)
  }

  const saveEditedTag = () => {
    if (!editingTag || !editTagName.trim()) return
    
    // Update custom tags
    const updatedCustomTags = customTags.map(tag => 
      tag.name === editingTag.name ? { name: editTagName.trim(), color: editTagColor } : tag
    )
    setCustomTags(updatedCustomTags)
    
    // Update selected tags if this tag is selected
    const updatedSelectedTags = selectedTags.map(tag => 
      tag.name === editingTag.name ? { name: editTagName.trim(), color: editTagColor } : tag
    )
    setSelectedTags(updatedSelectedTags)
    
    setEditingTag(null)
    setEditTagName('')
    setEditTagColor('#0051FE')
  }

  const cancelEditingTag = () => {
    setEditingTag(null)
    setEditTagName('')
    setEditTagColor('#0051FE')
  }

  const confirmDeleteTag = (tag: {name: string, color: string}) => {
    setTagToDelete(tag)
  }

  const deleteTag = () => {
    if (!tagToDelete) return
    
    // Remove from custom tags
    setCustomTags(customTags.filter(tag => tag.name !== tagToDelete.name))
    
    // Remove from selected tags if selected
    setSelectedTags(selectedTags.filter(tag => tag.name !== tagToDelete.name))
    
    setTagToDelete(null)
  }

  const cancelDeleteTag = () => {
    setTagToDelete(null)
  }

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1))
  const prev = () => setStep((s) => Math.max(s - 1, 0))

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>Add New Job</DialogTitle>
        </DialogHeader>

        {/* Stepper */}
        <div className="w-full bg-muted rounded">
          <div className="grid grid-cols-5 gap-2 p-3">
            {steps.map((label, i) => (
              <div key={label} className="space-y-1">
                <div className={`h-1 rounded ${i <= step ? 'bg-primary' : 'bg-muted-foreground/20'}`}></div>
                <div className="text-xs text-center">
                  <div className="font-semibold">Step {i + 1}</div>
                  <div className="text-muted-foreground">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step content */}
        {step === 0 && (
          <div className="space-y-4">
            <div className="font-semibold">Select or Create Client</div>
            
            {selectedClient && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-sm font-medium text-green-800">Selected Client:</div>
                <div className="text-sm text-green-700">
                  {selectedClient.name} • {selectedClient.email || selectedClient.phone || 'No contact info'}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setSelectedClient(null)}
                  className="mt-2"
                >
                  Change Client
                </Button>
              </div>
            )}

            {!selectedClient && (
              <>
                <div className="flex gap-2">
                  <Input
                    placeholder="Search existing client by name, email or phone number..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <Button variant="outline" onClick={loadClients} disabled={isLoadingClients}>
                    {isLoadingClients ? 'Loading...' : 'Search'}
                  </Button>
                  <Button onClick={() => setAddClientOpen(true)}>+ Add New Client</Button>
                </div>
                <div className="rounded border max-h-60 overflow-y-auto">
                  <div className="grid grid-cols-4 text-xs text-muted-foreground px-4 py-2 border-b bg-gray-50">
                    <div>Client</div>
                    <div>Email Address</div>
                    <div>Phone Number</div>
                    <div>Address</div>
                  </div>
                  {filteredClients.map((c) => (
                    <div 
                      key={c.id} 
                      className="grid grid-cols-4 px-4 py-3 text-sm border-b last:border-b-0 hover:bg-gray-50 cursor-pointer"
                      onClick={() => handleClientSelect(c)}
                    >
                      <div className="font-medium">{c.name}</div>
                      <div>{c.email || '—'}</div>
                      <div>{c.phone || '—'}</div>
                      <div>{c.address || '—'}</div>
                    </div>
                  ))}
                  {!filteredClients.length && (
                    <div className="px-4 py-6 text-sm text-muted-foreground">No clients found.</div>
                  )}
                </div>
              </>
            )}

            <div className="flex justify-end">
              <Button onClick={next} disabled={!selectedClient}>Next</Button>
            </div>

            <AddClientModal open={addClientOpen} onOpenChange={setAddClientOpen} onClientAdded={handleClientAdded} />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="font-semibold">Tags & Preferences</div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs mb-2">Date</div>
                  <Input type="date" />
                </div>
                <div>
                  <div className="text-xs mb-2">Time</div>
                  <Input type="time" />
                </div>
              </div>
              
              <div>
                <div className="text-xs mb-2">Tags</div>
                
                {/* Selected Tags Display */}
                {selectedTags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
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
                )}

                {/* Available Tags Selection */}
                <div className="mb-4">
                  <div className="text-xs font-medium mb-2">Select Tags</div>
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
                          <div className="absolute -top-5 -right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                startEditingTag(tag)
                              }}
                            >
                              <Edit2 size={10} />
                            </button>
                            <button
                              type="button"
                              className="w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                confirmDeleteTag(tag)
                              }}
                            >
                              <Trash2 size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add New Custom Tag Section */}
                <div className="space-y-3">
                  <div className="text-xs font-medium">Add New Custom Tag</div>
                  <div className="flex gap-2">
                    <div className="flex-1 relative">
                      <Input
                        placeholder="Enter Tag e.g. 'Urgent'"
                        value={newTagName}
                        onChange={(e) => setNewTagName(e.target.value)}
                        className="pr-8"
                      />
                      <Edit3 size={16} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>
                    <Button 
                      type="button"
                      onClick={() => setShowColorPicker(!showColorPicker)}
                      variant="outline"
                      className="px-3"
                    >
                      <div 
                        className="w-4 h-4 rounded border"
                        style={{ backgroundColor: newTagColor }}
                      />
                    </Button>
                    <Button 
                      type="button"
                      onClick={addCustomTag}
                      disabled={!newTagName.trim()}
                      className="px-3"
                    >
                      <Plus size={16} />
                    </Button>
                  </div>

                  {/* Advanced Color Picker */}
                  {showColorPicker && (
                    <div className="p-4 border rounded-lg bg-white shadow-lg">
                      <div className="text-sm font-medium mb-4">Choose Color</div>
                      
                      {/* Main Color Square */}
                      <div className="relative mb-4">
                        <div 
                          className="w-48 h-48 rounded border-2 border-gray-300 cursor-crosshair relative overflow-hidden"
                          style={{
                            background: `linear-gradient(to right, 
                              hsl(${hue}, 0%, 100%) 0%, 
                              hsl(${hue}, 100%, 50%) 100%
                            ), linear-gradient(to bottom, 
                              transparent 0%, 
                              hsl(${hue}, 100%, 0%) 100%
                            )`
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
                      <div className="mb-4">
                        <div className="text-xs font-medium mb-2">Hue</div>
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
                              className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                              style={{ left: `${(hue / 360) * 100}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Opacity Slider */}
                      <div className="mb-4">
                        <div className="text-xs font-medium mb-2">Opacity</div>
                        <div className="relative">
                          <div 
                            className="w-full h-6 rounded border border-gray-300 cursor-pointer relative"
                            style={{
                              background: `linear-gradient(to right, 
                                transparent 0%, 
                                hsl(${hue}, ${saturation}%, ${lightness}%) 100%
                              ), 
                              repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%) 50% / 8px 8px`
                            }}
                            onMouseDown={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect()
                              const x = e.clientX - rect.left
                              const newOpacity = Math.round((x / rect.width) * 100)
                              setOpacity(Math.max(0, Math.min(100, newOpacity)))
                            }}
                          >
                            <div
                              className="absolute top-0 w-1 h-full bg-white border border-gray-400 rounded pointer-events-none"
                              style={{ left: `${opacity}%` }}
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
                      <div className="mt-4">
                        <div className="text-xs font-medium mb-2">Quick Colors</div>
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

                {/* Edit Tag Modal */}
                {editingTag && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96 max-w-[90vw]">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">Edit Tag</h3>
                        <button
                          type="button"
                          onClick={cancelEditingTag}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X size={20} />
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-2 block">Tag Name</label>
                          <Input
                            value={editTagName}
                            onChange={(e) => setEditTagName(e.target.value)}
                            placeholder="Enter tag name"
                            className="w-full"
                          />
                        </div>
                        
                        <div>
                          <label className="text-sm font-medium mb-2 block">Color</label>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
                              style={{ backgroundColor: editTagColor }}
                              onClick={() => setShowColorPicker(!showColorPicker)}
                            />
                            <input
                              type="text"
                              value={editTagColor.toUpperCase()}
                              onChange={(e) => {
                                const hex = e.target.value
                                if (/^#[0-9A-Fa-f]{6}$/.test(hex)) {
                                  setEditTagColor(hex)
                                }
                              }}
                              className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded"
                            />
                          </div>
                        </div>
                        
                        <div className="flex gap-2 pt-4">
                          <Button
                            type="button"
                            onClick={saveEditedTag}
                            className="flex-1"
                            disabled={!editTagName.trim()}
                          >
                            Save Changes
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={cancelEditingTag}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Delete Confirmation Modal */}
                {tagToDelete && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96 max-w-[90vw]">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-red-600">Delete Tag</h3>
                        <button
                          type="button"
                          onClick={cancelDeleteTag}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X size={20} />
                        </button>
                      </div>
                      
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded border border-gray-300"
                            style={{ backgroundColor: tagToDelete.color }}
                          />
                          <div>
                            <p className="text-sm text-gray-600">Are you sure you want to delete this tag?</p>
                            <p className="font-medium text-gray-900">"{tagToDelete.name}"</p>
                          </div>
                        </div>
                        
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm text-yellow-800">
                            ⚠️ This action cannot be undone. The tag will be removed from all jobs and cannot be recovered.
                          </p>
                        </div>
                        
                        <div className="flex gap-2 pt-4">
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={deleteTag}
                            className="flex-1"
                          >
                            Yes, Delete Tag
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={cancelDeleteTag}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <Button variant="outline" onClick={prev}>Previous</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="font-semibold">Service Details</div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs mb-2">Category (Price Book)</div>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cleaning">Cleaning</SelectItem>
                    <SelectItem value="repair">Repair</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="text-xs mb-2">Service (Price Book)</div>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Service" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ac">AC Service</SelectItem>
                    <SelectItem value="duct">Duct Cleaning</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <div className="text-xs mb-2">Job Title</div>
                <Input placeholder="Enter Job Title" />
              </div>
              <div className="col-span-2">
                <div className="text-xs mb-2">Additional Notes</div>
                <Textarea placeholder="Describe the work to be done..." />
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <Button variant="outline" onClick={prev}>Previous</Button>
              <Button onClick={next}>Next</Button>
            </div>
          </div>
        )}

        {step > 2 && (
          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={prev}>
              Previous
            </Button>
            <Button onClick={next}>Next</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
