import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { X } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface Tag {
  name: string
  color: string
}

interface TagEditModalProps {
  editingTag: Tag | null
  editTagName: string
  setEditTagName: (name: string) => void
  editTagColor: string
  setEditTagColor: (color: string) => void
  onSave: () => void
  onCancel: () => void
}

export default function TagEditModal({
  editingTag,
  editTagName,
  setEditTagName,
  editTagColor,
  setEditTagColor,
  onSave,
  onCancel
}: TagEditModalProps) {
  const { toast } = useToast()
  if (!editingTag) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 max-w-[90vw]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Edit Tag</h3>
          <button
            type="button"
            onClick={onCancel}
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
                onClick={() => {/* Add color picker functionality */}}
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
              onClick={onSave}
              className="flex-1"
              disabled={!editTagName.trim()}
            >
              Save Changes
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
