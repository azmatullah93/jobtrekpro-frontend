import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

interface Tag {
  name: string
  color: string
}

interface TagDeleteModalProps {
  tagToDelete: Tag | null
  onConfirm: () => void
  onCancel: () => void
}

export default function TagDeleteModal({
  tagToDelete,
  onConfirm,
  onCancel
}: TagDeleteModalProps) {
  if (!tagToDelete) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 max-w-[90vw]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-red-600">Delete Tag</h3>
          <button
            type="button"
            onClick={onCancel}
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
              onClick={onConfirm}
              className="flex-1"
            >
              Yes, Delete Tag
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
