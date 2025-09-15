import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import { Plus, X } from 'lucide-react'
import React, { useState } from 'react'

interface AddClientModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onClientAdded: () => void
}

const AddClientModal: React.FC<AddClientModalProps> = ({ open, onOpenChange, onClientAdded }) => {
  const { user } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [newTag, setNewTag] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
    tags: [] as string[]
  })

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      notes: '',
      tags: []
    })
    setNewTag('')
  }

  const addTag = () => {
    if (!newTag.trim() || formData.tags.includes(newTag.trim())) return

    setFormData((prev) => ({
      ...prev,
      tags: [...prev.tags, newTag.trim()]
    }))
    setNewTag('')
  }

  const removeTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      toast({
        title: 'Error',
        description: 'Client name is required',
        variant: 'destructive'
      })
      return
    }

    setLoading(true)
    try {
      const response = await api.post('/clients', formData)

      toast({
        title: 'Success',
        description: 'Client added successfully'
      })

      resetForm()
      onOpenChange(false)
      onClientAdded()
    } catch (error: any) {
      console.error('Error adding client:', error)
      const errorMessage = error.response?.data?.message || 'Failed to add client. Please try again.'
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const suggestedTags = ['VIP', 'Commercial', 'Residential', 'High Priority', 'Recurring', 'New Client']

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[80vw] max-w-none max-h-[90vh] rounded-xl overflow-hidden p-0 flex flex-col [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <DialogHeader>
          <DialogTitle className="text-[30px] font-bold text-black ml-[49px] mt-8 -mb-5">Add New Client</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
          <div className="p-6 ml-[25px] mr-[25px] space-y-6 flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Basic Information */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="name" className="text-[14px] font-semibold text-[#000000]">
                    Name
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => {
                      const value = e.target.value;
                      // Allow only alphabetic characters and spaces
                      const filteredValue = value.replace(/[^a-zA-Z ]/g, '');
                      setFormData({ ...formData, name: filteredValue });
                    }}
                    placeholder="Enter name"
                    required
                    className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="email" className="text-[14px] font-semibold text-[#000000]">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter Email"
                      className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-[14px] font-semibold text-[#000000]">
                      Business Phone Number
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Allow only numbers, +, -, (, ), and spaces
                        const filteredValue = value.replace(/[^0-9+()\- ]/g, '');
                        setFormData({ ...formData, phone: filteredValue });
                      }}
                      placeholder="+1 (555) 123-4567"
                      className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address" className="text-[14px] font-semibold text-[#000000]">
                    Address
                  </Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter Address"
                    className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                  />
                </div>
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-4">
              <h3 className="font-semibold text-[14px] text-[#000000]">Quick Tags</h3>
              <div className="space-y-3">
                {/* Current Tags */}
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-[#0051fe] font-medium text-[12px]"
                        onClick={() => removeTag(tag)}
                      >
                        {tag}
                        <X className="h-3 w-3 ml-1" />
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {suggestedTags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="cursor-pointer rounded-[3.81px] bg-[#E0EAFE] text-[#0051fe] pt-[4px] pr-[7.62px] pl-[7.62px] pb-[4px] gap-[3.81px] font-medium text-[12px]"
                      onClick={() => {
                        if (!formData.tags.includes(tag)) {
                          setFormData((prev) => ({
                            ...prev,
                            tags: [...prev.tags, tag]
                          }))
                        }
                      }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>

                {/* Add New Tag */}
                <div className="w-full mt-4 mb-4">
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="tag" className="text-[14px] font-semibold text-[#000000]">
                      Add Tags
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="tag"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="Add a tag"
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        className="flex-1 h-10"
                      />
                      <Button
                        type="button"
                        onClick={addTag}
                        className="bg-[#DFE9FF] text-black font-bold text-[14px] h-[41px] w-[139px] borde-[1px] border-[#0051FE]"
                      >
                        <Plus className="h-4 w-4" />
                        Add Tag
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="notes" className="font-semibold text-[14px] text-[#000000">
                  Job Description
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Describe the work to be done..."
                  rows={3}
                  className="mt-[16px] h-[40px] border-[1px] border-[#d1d5db] rounded-[8px] pt-[3.81px] pr-[15px] pl-[15px] pb-[3.81px] font-regular text-[14px] text-black placeholder:text-[#6b7280]"
                />
              </div>
            </div>
          </div>
          {/* Actions */}
          <div className="flex gap-3 pb-10 mt-2 items-center justify-center border-gray-200">
            <Button
              type="button"
              variant="outline"
              className="w-[139px] h-[41px] rounded-[8px] border-[1px] bg-[#F6F7F9] border-[#9CA3AF] font-bold text-[14px] text-black"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-[139px] h-[41px] rounded-[8px] bg-[#0051FE] font-bold text-[14px] text-white hover:bg-[#0046e0]"
            >
              Add User
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddClientModal
