import { Button } from '@/components/ui/button'
import { useCreateUpload, useDeleteUpload } from '@/features/upload'
import { cn } from '@/lib/utils'
import { Loader2, Upload, X, Camera, Image as ImageIcon } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'

interface JobImageUploadProps {
  onUpload?: (uploadedImage: {id: string, url: string, thumbnail: string, uploadedAt: string, phase?: string}) => void
  onDelete?: (uploadId: string) => void
  uploadedImages?: Array<{
    id: string
    url: string
    thumbnail: string
    uploadedAt: string
    phase?: 'on_my_way' | 'job_started' | 'job_finished'
  }>
  maxImages?: number
  phase?: 'on_my_way' | 'job_started' | 'job_finished'
  disabled?: boolean
  currentStatus?: 'Scheduled' | 'On My Way' | 'Job Started' | 'Job Finished'
}

export default function JobImageUpload({ 
  onUpload, 
  onDelete, 
  uploadedImages = [], 
  maxImages = 10,
  phase = 'job_started',
  disabled = false,
  currentStatus = 'Scheduled'
}: JobImageUploadProps) {
  const { mutate: uploadFile, isPending } = useCreateUpload()
  const { mutate: deleteUpload, isPending: isDeleting } = useDeleteUpload()
  const input = useRef<HTMLInputElement | null>(null)
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set())
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({})
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null)

  const getPhaseText = () => {
    switch (phase) {
      case 'on_my_way':
        return 'Take photos of your journey to the job site'
      case 'job_started':
        return 'Document your work progress with photos'
      case 'job_finished':
        return 'Show photos of your completed work'
      default:
        return 'Upload photos for this job phase'
    }
  }

  // Function to determine if an image can be deleted based on current status
  const canDeleteImage = (imagePhase?: string) => {
    if (!imagePhase) return true // If no phase info, allow deletion (backward compatibility)
    
    const statusToPhaseMap: { [key: string]: string } = {
      'Scheduled': 'scheduled',
      'On My Way': 'on_my_way',
      'Job Started': 'job_started',
      'Job Finished': 'job_finished'
    }
    
    const currentPhase = statusToPhaseMap[currentStatus] || 'scheduled'
    
    // Only allow deletion if the image was uploaded in the current phase
    return imagePhase === currentPhase
  }

  const uploadFileSequentially = useCallback(async (files: File[]) => {
    console.log('🚀 Starting sequential upload of', files.length, 'files')
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const fileId = `${file.name}-${Date.now()}-${i}`
      
      console.log(`🚀 Uploading file ${i + 1}/${files.length}:`, file.name)
      
      // Add to uploading files set
      setUploadingFiles(prev => new Set([...prev, fileId]))
      setUploadProgress(prev => ({ ...prev, [fileId]: 0 }))
      
      try {
        // Create a promise for the upload
        const uploadPromise = new Promise((resolve, reject) => {
          console.log('🚀 Calling uploadFile for:', file.name, 'with phase:', phase)
          uploadFile(
            { file, phase },
            {
              onSuccess: (data) => {
                console.log('🚀 Upload success for:', file.name, data)
                // Create the image object with the correct structure
                const uploadedImage = {
                  id: data.data.id,
                  url: data.data.url,
                  thumbnail: data.data.url, // Use the same URL for thumbnail
                  uploadedAt: data.data.createdAt || new Date().toISOString(),
                  phase: data.data.phase || phase // Use phase from server response or fallback to current phase
                }
                
                console.log('📤 JobImageUpload - Upload success, calling onUpload with:', uploadedImage)
                if (onUpload) {
                  onUpload(uploadedImage)
                  console.log('📤 JobImageUpload - onUpload called successfully')
                } else {
                  console.log('📤 JobImageUpload - onUpload is undefined!')
                }
                resolve(data)
              },
              onError: (error) => {
                console.error('Upload failed for:', file.name, error)
                reject(error)
              }
            }
          )
        })
        
        // Wait for this upload to complete before starting the next one
        await uploadPromise
        console.log(`🚀 File ${i + 1}/${files.length} uploaded successfully`)
        
        // Small delay between uploads to prevent overwhelming the server
        if (i < files.length - 1) {
          console.log('🚀 Waiting 500ms before next upload...')
          await new Promise(resolve => setTimeout(resolve, 500))
        }
        
      } catch (error) {
        console.error('Upload failed for:', file.name, error)
      } finally {
        // Remove from uploading files
        setUploadingFiles(prev => {
          const newSet = new Set(prev)
          newSet.delete(fileId)
          return newSet
        })
        setUploadProgress(prev => {
          const newProgress = { ...prev }
          delete newProgress[fileId]
          return newProgress
        })
        console.log(`🚀 Cleaned up file ${i + 1}/${files.length}`)
      }
    }
    console.log('🚀 Sequential upload completed')
  }, [uploadFile, onUpload, phase])

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (disabled) return

      const filesToUpload = acceptedFiles.slice(0, maxImages - uploadedImages.length)
      
      // Upload files sequentially
      uploadFileSequentially(filesToUpload)
    },
    [disabled, maxImages, uploadedImages.length, uploadFileSequentially]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxFiles: maxImages - uploadedImages.length,
    multiple: true,
    disabled: disabled || uploadedImages.length >= maxImages
  })

  const handleDelete = useCallback((uploadId: string) => {
    setDeletingImageId(uploadId)
    deleteUpload(uploadId, {
      onSuccess: () => {
        setDeletingImageId(null)
        if (onDelete) {
          onDelete(uploadId)
        }
      },
      onError: () => {
        setDeletingImageId(null)
      }
    })
  }, [deleteUpload, onDelete])

  const canUploadMore = uploadedImages.length < maxImages && !disabled
  const isUploading = uploadingFiles.size > 0

  return (
    <div className="space-y-4">
      {/* Upload Area */}
      {canUploadMore && (
        <div
          className={cn(
            'relative p-6 border-2 border-dashed border-gray-300 rounded-lg transition-colors',
            isDragActive && 'border-blue-500 bg-blue-50',
            disabled && 'opacity-50 cursor-not-allowed',
            isUploading && 'border-blue-500 bg-blue-50'
          )}
          {...getRootProps()}
        >
          <input {...getInputProps()} ref={input} />
          <div className="text-center">
            <div className="mx-auto w-12 h-12 mb-4 flex items-center justify-center">
              {isUploading ? (
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
              ) : (
                <Upload className="w-8 h-8 text-gray-400" />
              )}
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {isDragActive ? 'Drop images here' : 
               isUploading ? 'Uploading images...' : 
               'Upload Images'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {isUploading ? `Uploading images... (${uploadingFiles.size} remaining)` : getPhaseText()}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation()
                input.current?.click()
              }}
              disabled={disabled || isUploading}
            >
              <Camera className="w-4 h-4 mr-2" />
              {isUploading ? 'Uploading...' : 'Choose Images'}
            </Button>
            <p className="text-xs text-gray-500 mt-2">
              {uploadedImages.length}/{maxImages} images uploaded
              {isUploading && ` • ${uploadingFiles.size} uploading`}
            </p>
          </div>
        </div>
      )}

      {/* Uploaded Images Grid */}
      {uploadedImages.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-gray-600" />
            <h4 className="text-sm font-medium text-gray-900">
              {disabled ? 'Contractor Uploaded Images' : 'Uploaded Images'} ({uploadedImages.length})
            </h4>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {uploadedImages.map((image) => (
              <div key={image.id} className="relative group">
                <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                  <img
                    src={image.thumbnail}
                    alt={`Job image ${image.id}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Delete Button */}
                {!disabled && canDeleteImage(image.phase) && (
                  <Button
                    size="icon"
                    variant="destructive"
                    className="absolute top-1 right-1 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDelete(image.id)}
                    disabled={deletingImageId === image.id}
                  >
                    {deletingImageId === image.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <X className="w-3 h-3" />
                    )}
                  </Button>
                )}
                
                {/* Lock indicator for images from previous phases */}
                {!disabled && !canDeleteImage(image.phase) && (
                  <div className="absolute top-1 right-1 w-6 h-6 bg-gray-500 rounded-full flex items-center justify-center">
                    <X className="w-3 h-3 text-white" />
                  </div>
                )}
                
                {/* Upload Time - Only show for contractor view, not admin */}
                {!disabled && (
                  <div className="absolute bottom-1 left-1 right-1">
                    <div className="bg-black/50 text-white text-xs px-2 py-1 rounded text-center">
                      {new Date(image.uploadedAt).toLocaleTimeString()}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Images Message for Admin View */}
      {disabled && uploadedImages.length === 0 && (
        <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
          <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No images uploaded yet</p>
          <p className="text-sm text-gray-400 mt-1">
            The contractor will upload images during different job phases
          </p>
        </div>
      )}

      {/* Max Images Reached */}
      {!disabled && uploadedImages.length >= maxImages && (
        <div className="text-center py-4 text-sm text-gray-500">
          Maximum {maxImages} images reached
        </div>
      )}
    </div>
  )
}
