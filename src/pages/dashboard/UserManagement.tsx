import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from '@/hooks/use-toast'
import api from '@/lib/axios'
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Shield,
  UserCheck,
  Users
} from 'lucide-react'
import { useEffect, useState } from 'react'

export default function UserManagement() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [contractors, setContractors] = useState([])
  const [contractorsLoading, setContractorsLoading] = useState(true)
  const [adminUsers, setAdminUsers] = useState([])
  const [adminUsersLoading, setAdminUsersLoading] = useState(true)
  const [vaAssistants, setVaAssistants] = useState([])
  const [vaLoading, setVaLoading] = useState(true)

  const [newVA, setNewVA] = useState({
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: ''
  })

  const [isOpen, setIsOpen] = useState(false)
  const [editingVA, setEditingVA] = useState(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingVA, setDeletingVA] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [recordsPerPage] = useState(10)
  const [vaErrors, setVaErrors] = useState({
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: ''
  })
  const [creatingVA, setCreatingVA] = useState(false)

  // Create admin user object from current logged-in user
  const createCurrentAdminUser = () => {
    if (!currentUser) return null

    return {
      id: currentUser.id,
      name: `${currentUser.firstName} ${currentUser.lastName}`,
      email: currentUser.email,
      role: currentUser.role || 'owner',
      status: currentUser.emailVerified ? 'active' : 'pending',
      lastLogin: 'Current Session',
      avatar: (currentUser as any).avatar_url || currentUser.picture || null
    }
  }

  // Fetch admin users from API
  const fetchAdminUsers = async () => {
    try {
      setAdminUsersLoading(true)
      // Use a safer endpoint that exists
      const response = await api.get('/profile')
      console.log('Fetch Admin Users Response:', response.data)
      console.log('Current User Data:', currentUser)
      console.log('Current User Avatar Fields:', {
        picture: currentUser?.picture,
        // Check if currentUser has any avatar-related properties
        ...(currentUser as any)
      })

      // Check if profile response has avatar data
      if (response.data.success && response.data.data) {
        console.log('Profile Response Data:', response.data.data)
        console.log('Profile Avatar Fields:', {
          avatar_url: response.data.data.avatar_url,
          picture: response.data.data.picture,
          avatar: response.data.data.avatar
        })
      }

      if (response.data.success) {
        // Use the profile response data to create admin user with proper avatar
        const profileData = response.data.data || response.data
        console.log('Using profile data for admin:', profileData)

        const adminUser = {
          id: currentUser.id,
          name: `${currentUser.firstName} ${currentUser.lastName}`,
          email: currentUser.email,
          role: currentUser.role || 'owner',
          status: currentUser.emailVerified ? 'active' : 'pending',
          lastLogin: 'Current Session',
          avatar: profileData.avatar_url || profileData.picture || profileData.avatar || null
        }

        console.log('Created admin user with avatar:', adminUser)
        setAdminUsers([adminUser])
      } else {
        // If API fails, just show current user
        console.log('API failed, using current user data as fallback')
        const currentAdmin = createCurrentAdminUser()
        if (currentAdmin) {
          setAdminUsers([currentAdmin])
        }
        toast({
          title: 'Warning',
          description: 'Using current user data only',
          variant: 'default'
        })
      }
    } catch (error: any) {
      console.error('Error fetching admin users:', error)

      // Handle specific error cases without logging out
      if (error.response?.status === 401) {
        console.warn('Unauthorized access, but user is authenticated - using current user data')
      }

      // If API fails, just show current user
      console.log('API error, using current user data as fallback')
      const currentAdmin = createCurrentAdminUser()
      if (currentAdmin) {
        setAdminUsers([currentAdmin])
      }
      toast({
        title: 'Warning',
        description: 'Using current user data only',
        variant: 'default'
      })
    } finally {
      setAdminUsersLoading(false)
    }
  }

  // Fetch all contractors from API to show their real status
  const fetchContractors = async () => {
    try {
      setContractorsLoading(true)
      // Use the correct contractors endpoint
      const response = await api.get('/contractors')
      console.log('Fetch Contractors Response:', response.data)

      if (response.data.success) {
        const contractorsData = response.data.data || []
        console.log('Contractors Data to set:', contractorsData)
        setContractors(Array.isArray(contractorsData) ? contractorsData : [])
      } else {
        console.warn('No contractors data available')
        setContractors([])
      }
    } catch (error: any) {
      console.error('Error fetching contractors:', error)

      // Handle specific error cases without logging out
      if (error.response?.status === 401) {
        console.warn('Unauthorized access to contractors endpoint - setting empty array')
      } else if (error.response?.status === 404) {
        console.warn('Contractors endpoint not found - setting empty array')
      }

      // Don't show error toast for contractors, just set empty array
      setContractors([])
    } finally {
      setContractorsLoading(false)
    }
  }

  // Fetch VA Assistants from API
  const fetchVaAssistants = async () => {
    try {
      setVaLoading(true)
      // Try the VA endpoint, but don't fail if it doesn't exist
      const response = await api.get('/va')
      console.log('Fetch VA Assistants Response:', response.data)

      if (response.data.success) {
        const vaData = response.data.data?.va_assistants || response.data.va_assistants || response.data.data || []
        console.log('VA Data to set:', vaData)
        setVaAssistants(Array.isArray(vaData) ? vaData : [])
      } else {
        console.warn('No VA assistants data available')
        setVaAssistants([])
      }
    } catch (error: any) {
      console.error('Error fetching VA Assistants:', error)

      // Handle specific error cases without logging out
      if (error.response?.status === 401) {
        console.warn('Unauthorized access to VA endpoint - setting empty array')
      } else if (error.response?.status === 404) {
        console.warn('VA endpoint not found - setting empty array')
      }

      // Don't show error toast for VA, just set empty array
      setVaAssistants([])
    } finally {
      setVaLoading(false)
    }
  }

  // Add validation function for VA form
  const validateVAForm = () => {
    const newErrors = {
      first_name: '',
      last_name: '',
      email: '',
      mobile_number: ''
    }

    let isValid = true

    // Validate first name
    if (!newVA.first_name.trim()) {
      newErrors.first_name = 'First name is required'
      isValid = false
    }

    // Validate last name
    if (!newVA.last_name.trim()) {
      newErrors.last_name = 'Last name is required'
      isValid = false
    }

    // Validate email
    if (!newVA.email.trim()) {
      newErrors.email = 'Email is required'
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newVA.email)) {
      newErrors.email = 'Please enter a valid email address'
      isValid = false
    }

    // Validate mobile number
    if (!newVA.mobile_number.trim()) {
      newErrors.mobile_number = 'Mobile number is required'
      isValid = false
    }

    setVaErrors(newErrors)
    return isValid
  }

  // Create new VA Assistant
  const handleCreateVA = async () => {
    // Validate form before submitting
    if (!validateVAForm()) {
      return
    }

    try {
      setCreatingVA(true)

      const vaFormData = {
        first_name: newVA.first_name,
        last_name: newVA.last_name,
        email: newVA.email,
        mobile_number: newVA.mobile_number
      }

      const response = await api.post('/va', vaFormData)

      if (response.data.success) {
        // Get the new VA data from response
        const responseData = response.data.data || response.data.va
        
        // Ensure proper data structure with both camelCase and snake_case for compatibility
        const newVAData = {
          id: responseData?.id || Date.now(),
          firstName: newVA.first_name,
          lastName: newVA.last_name,
          first_name: newVA.first_name,
          last_name: newVA.last_name,
          email: newVA.email,
          mobileNumber: newVA.mobile_number,
          mobile_number: newVA.mobile_number,
          status: responseData?.status || 'invited',
          createdAt: responseData?.createdAt || new Date().toISOString()
        }

        // Add new VA to state without API call
        setVaAssistants((prev) => [...prev, newVAData])

        toast({
          title: 'Success',
          description: 'VA Assistant created successfully!'
        })

        // Reset form and close modal
        setNewVA({
          first_name: '',
          last_name: '',
          email: '',
          mobile_number: ''
        })
        setVaErrors({
          first_name: '',
          last_name: '',
          email: '',
          mobile_number: ''
        })
        setIsOpen(false)
      } else {
        toast({
          title: 'Error',
          description: response.data.message || 'Failed to create VA Assistant',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error creating VA Assistant:', error)
      toast({
        title: 'Error',
        description: 'Failed to create VA Assistant',
        variant: 'destructive'
      })
    } finally {
      setCreatingVA(false)
    }
  }

  const handleRoleChange = (userId: number, newRole: string) => {
    setUsers(users.map((user) => (user.id === userId ? { ...user, role: newRole } : user)))
  }

  const handleStatusChange = (userId: number, newStatus: string) => {
    setUsers(users.map((user) => (user.id === userId ? { ...user, status: newStatus } : user)))
  }

  const handleDeleteUser = (userId: number) => {
    setUsers(users.filter((user) => user.id !== userId))
  }

  // Handle VA Assistant deletion confirmation
  const handleDeleteVAClick = (va: any) => {
    setDeletingVA(va)
    setIsDeleteOpen(true)
  }

  // Handle VA Assistant deletion
  const handleDeleteVA = async () => {
    if (!deletingVA) return

    try {
      const response = await api.delete(`/va/${deletingVA.id}/delete`)

      if (response.data.success) {
        toast({
          title: 'Success',
          description: 'VA Assistant deleted successfully!'
        })

        // Remove VA from state without API call
        setVaAssistants((prev) => prev.filter((va) => va.id !== deletingVA.id))

        // Reset state and close modals
        setDeletingVA(null)
        setIsDeleteOpen(false)
        setIsDetailsOpen(false) // Close the details modal
        setSelectedUser(null) // Clear selected user
      } else {
        toast({
          title: 'Error',
          description: response.data.message || 'Failed to delete VA Assistant',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error deleting VA Assistant:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete VA Assistant',
        variant: 'destructive'
      })
    }
  }

  // Open user details modal
  const openUserDetails = (user) => {
    console.log('Opening user details for:', user)
    console.log('User avatar:', user.avatar)
    setSelectedUser(user)
    setIsDetailsOpen(true)
  }

  // Handle VA Assistant editing
  const handleEditVA = (va: any) => {
    setEditingVA({
      id: va.id,
      first_name: va.firstName || va.first_name,
      last_name: va.lastName || va.last_name,
      email: va.email,
      mobile_number: va.mobileNumber || va.mobile_number,
      status: va.status || 'invited'
    })
    setIsEditOpen(true)
  }

  // Handle VA Assistant update
  const handleUpdateVA = async () => {
    try {
      // Prepare update data - exclude email if user is active
      const updateData: any = {
        first_name: editingVA.first_name,
        last_name: editingVA.last_name,
        mobile_number: editingVA.mobile_number
      }

      // Only include email if user is not active
      if (editingVA.status !== 'active' && editingVA.status !== 'approved') {
        updateData.email = editingVA.email
      }

      const response = await api.put(`/va/${editingVA.id}/edit`, updateData)

      if (response.data.success) {
        // Update VA in state without API call
        setVaAssistants((prev) =>
          prev.map((va) => {
            if (va.id === editingVA.id) {
              return {
                ...va,
                firstName: editingVA.first_name,
                lastName: editingVA.last_name,
                mobileNumber: editingVA.mobile_number,
                // Only update email if it was allowed to change
                ...(editingVA.status !== 'active' && editingVA.status !== 'approved' && { email: editingVA.email })
              }
            }
            return va
          })
        )

        // Close the edit modal first
        setEditingVA(null)
        setIsEditOpen(false)

        // Close the details modal if it's open to prevent data sync issues
        setIsDetailsOpen(false)
        setSelectedUser(null)

        // Show success message explaining why modal closed
        toast({
          title: 'Success',
          description: 'VA Assistant updated successfully!',
          variant: 'default'
        })
      } else {
        toast({
          title: 'Error',
          description: response.data.message || 'Failed to update VA Assistant',
          variant: 'destructive'
        })
      }
    } catch (error) {
      console.error('Error updating VA Assistant:', error)
      toast({
        title: 'Error',
        description: 'Failed to update VA Assistant',
        variant: 'destructive'
      })
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return Crown
      case 'va_admin':
        return Shield
      case 'technician':
        return UserCheck
      default:
        return Users
    }
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner':
        return 'destructive'
      case 'va_admin':
        return 'default'
      case 'technician':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  // Fetch data on component mount
  useEffect(() => {
    if (currentUser && currentUser.id) {
      console.log('Current user authenticated, fetching data...')

      // Add a small delay to ensure authentication is stable
      const timer = setTimeout(() => {
        fetchAdminUsers()
        fetchContractors()
        fetchVaAssistants()
      }, 100)

      return () => clearTimeout(timer)
    } else {
      console.log('No current user, skipping data fetch')
      setAdminUsersLoading(false)
      setContractorsLoading(false)
      setVaLoading(false)
    }
  }, [currentUser])

  // Add a safety check for authentication
  useEffect(() => {
    if (!currentUser) {
      console.log('User not authenticated, redirecting...')
      // Don't redirect immediately, let the component handle it
    }
  }, [currentUser])

  // Add retry mechanism for failed API calls
  const retryFailedCalls = () => {
    console.log('Retrying failed API calls...')
    fetchAdminUsers()
    fetchContractors()
    fetchVaAssistants()
  }

  // Combine all users for the Team Members table in the order: admins first, then contractors, then VA
  const combinedUsers = [
    ...adminUsers.map((user) => ({
      ...user,
      isAdmin: true,
      userType: 'admin',
      avatar: user.avatar || user.picture || user.avatar_url || null
    })),
    ...contractors.map((contractor) => ({
      id: contractor.id,
      name: `${contractor.firstName} ${contractor.lastName}`,
      email: contractor.email,
      role: 'contractor', // Fixed role for contractors
      status: contractor.status || 'pending', // Use real contractor status
      lastLogin: 'N/A',
      avatar: contractor.avatar_url || null,
      isAdmin: false,
      userType: 'contractor',
      // Additional contractor fields
      phone: contractor.phone,
      location: contractor.home_base_address,
      specializations: contractor.specializations
    })),
    ...vaAssistants.map((va) => ({
      id: va.id,
      name: `${va.firstName || va.first_name} ${va.lastName || va.last_name}`,
      email: va.email,
      role: 'va_admin', // Fixed role for VA assistants
      status: va.status || 'invited',
      lastLogin:
        va.lastLoginAt || va.last_login_at ? new Date(va.lastLoginAt || va.last_login_at).toLocaleDateString() : 'N/A',
      avatar: va.avatarUrl || va.avatar_url || null,
      isAdmin: false,
      userType: 'va_admin',
      // Additional VA fields for editing
      firstName: va.firstName || va.first_name,
      lastName: va.lastName || va.last_name,
      mobileNumber: va.mobileNumber || va.mobile_number,
      created_at: va.createdAt || va.created_at
    }))
  ]

  console.log(combinedUsers, 'COMBINED USERS')

  // Pagination logic
  const indexOfLastRecord = currentPage * recordsPerPage
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage
  const currentRecords = combinedUsers.slice(indexOfFirstRecord, indexOfLastRecord)
  const totalPages = Math.ceil(combinedUsers.length / recordsPerPage)

  const userStats = {
    total: adminUsers.length + contractors.length + vaAssistants.length,
    active:
      adminUsers.filter((u) => u.status === 'active').length +
      contractors.filter((c) => c.status === 'approved').length +
      vaAssistants.filter((v) => v.status === 'active').length,
    admins: adminUsers.length,
    technicians: contractors.length,
    vaAssistants: vaAssistants.length
  }

  console.log(userStats, 'userStats')

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-secondary/20 flex items-center justify-center">
        <div className="text-center">
          <div className="text-muted-foreground">Please log in to view user management</div>
        </div>
      </div>
    )
  }

  if (adminUsersLoading || contractorsLoading || vaLoading) {
    return (
      <div className="min-h-screen bg-gradient-secondary/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading users...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF]">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute" />
        <div className="relative">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex flex-col">
              <h1 className="text-[30px] font-bold text-[#000000]">User Management</h1>
              <p className="text-[#6B7280] text-[14px] font-regular mt-[8px]">
                Manage team members, roles, and permissions
              </p>
            </div>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#0051FE] w-[125px] h-[41px] rounded-[8px] font-bold text-white text-[14px] hover-scale shadow-glow">
                  + Add VA
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[1300px] w-[90vw]">
                <DialogHeader>
                  <DialogTitle className="text-[24px] font-bold text-[#1F2937] ml-[15px]">Add VA</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-6 mb-[12px] mr-[15px] ml-[15px]">
                  <div className="space-y-[16px]">
                    <div className="space-y-[16px]">
                      <Label htmlFor="va_first_name" className="text-[14px] font-semibold text-[#000000]">
                        First Name
                      </Label>
                      <Input
                        id="va_first_name"
                        value={newVA.first_name}
                        onChange={(e) => {
                          const value = e.target.value
                          // Allow only letters, spaces, hyphens, and apostrophes
                          const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                          setNewVA({ ...newVA, first_name: filteredValue })
                        }}
                        placeholder="Enter first name"
                        className="h-[40px] border-[#D1D5DB] placeholder:text-[#6B7280] font-regular text-[14px] text-black focus-visible:ring-[#6B7280]"
                      />
                      {vaErrors.first_name && <span className="text-red-500 text-sm">{vaErrors.first_name}</span>}
                    </div>
                    <div className="space-y-[16px]">
                      <Label htmlFor="va_email" className="text-[14px] font-semibold text-[#000000]">
                        Email
                      </Label>
                      <Input
                        id="va_email"
                        type="email"
                        value={newVA.email}
                        onChange={(e) => setNewVA({ ...newVA, email: e.target.value })}
                        placeholder="Enter Email"
                        className="h-[40px] border-[#D1D5DB] placeholder:text-[#6B7280] font-regular text-[14px] text-black focus-visible:ring-[#6B7280]"
                      />
                      {vaErrors.email && <span className="text-red-500 text-sm">{vaErrors.email}</span>}
                    </div>
                  </div>
                  <div className="space-y-[16px]">
                    <div className="space-y-[16px]">
                      <Label htmlFor="va_last_name" className="text-[14px] font-semibold text-[#000000]">
                        Last Name
                      </Label>
                      <Input
                        id="va_last_name"
                        value={newVA.last_name}
                        onChange={(e) => {
                          const value = e.target.value
                          // Allow only letters, spaces, hyphens, and apostrophes
                          const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                          setNewVA({ ...newVA, last_name: filteredValue })
                        }}
                        placeholder="Enter last name"
                        className="h-[40px] border-[#D1D5DB] placeholder:text-[#6B7280] font-regular text-[14px] text-black focus-visible:ring-[#6B7280]"
                      />
                      {vaErrors.last_name && <span className="text-red-500 text-sm">{vaErrors.last_name}</span>}
                    </div>
                    <div className="space-y-[16px]">
                      <Label htmlFor="va_mobile" className="text-[14px] font-semibold text-[#000000]">
                        Mobile Number
                      </Label>
                      <Input
                        id="va_mobile"
                        type="tel"
                        value={newVA.mobile_number}
                        onChange={(e) => {
                          const value = e.target.value
                          // Allow only numbers, +, -, (, ), and spaces
                          const filteredValue = value.replace(/[^0-9+()\- ]/g, '')
                          setNewVA({ ...newVA, mobile_number: filteredValue })
                        }}
                        placeholder="+1 (555) 123-4567"
                        className="h-[40px] border-[#D1D5DB] placeholder:text-[#6B7280] font-regular text-[14px] text-black focus-visible:ring-[#6B7280]"
                      />
                      {vaErrors.mobile_number && <span className="text-red-500 text-sm">{vaErrors.mobile_number}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex justify-center gap-4 mb-[7px]">
                  <Button
                    variant="outline"
                    onClick={() => setIsOpen(false)}
                    className="w-[139px] h-[41px] text-[14px] font-bold text-[#000000] border-[1px] rounded-[8px] bg-[#F6F7F9] border-[#9CA3AF] hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateVA}
                    disabled={creatingVA}
                    className="w-[139px] h-[41px] text-[14px] font-bold text-[#FFFFFF] border-[1px] rounded-[8px] bg-[#0051FE] hover:bg-[#0046E0] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creatingVA ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Add VA'
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Edit VA Assistant Modal */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Edit VA Assistant</DialogTitle>
                </DialogHeader>
                {editingVA && (
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="edit_va_first_name">First Name</Label>
                      <Input
                        id="edit_va_first_name"
                        value={editingVA.first_name}
                        onChange={(e) => {
                          const value = e.target.value
                          // Allow only letters, spaces, hyphens, and apostrophes
                          const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                          setEditingVA({ ...editingVA, first_name: filteredValue })
                        }}
                        placeholder="Enter first name"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit_va_last_name">Last Name</Label>
                      <Input
                        id="edit_va_last_name"
                        value={editingVA.last_name}
                        onChange={(e) => {
                          const value = e.target.value
                          // Allow only letters, spaces, hyphens, and apostrophes
                          const filteredValue = value.replace(/[^a-zA-Z\s'-]/g, '')
                          setEditingVA({ ...editingVA, last_name: filteredValue })
                        }}
                        placeholder="Enter last name"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit_va_email">Email</Label>
                      <Input
                        id="edit_va_email"
                        type="email"
                        value={editingVA.email}
                        onChange={(e) => setEditingVA({ ...editingVA, email: e.target.value })}
                        placeholder="Enter email address"
                        disabled={editingVA.status === 'active' || editingVA.status === 'approved'}
                        className={
                          editingVA.status === 'active' ||
                          editingVA.status === 'approved' ||
                          editingVA.status === 'invited'
                            ? 'opacity-50 cursor-not-allowed'
                            : ''
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="edit_va_mobile">Mobile Number</Label>
                      <Input
                        id="edit_va_mobile"
                        type="tel"
                        value={editingVA.mobile_number}
                        onChange={(e) => {
                          const value = e.target.value
                          // Allow only numbers, +, -, (, ), and spaces
                          const filteredValue = value.replace(/[^0-9+()\- ]/g, '')
                          setEditingVA({ ...editingVA, mobile_number: filteredValue })
                        }}
                        placeholder="+1 (555) 123-4567"
                      />
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button onClick={handleUpdateVA} className="flex-1">
                    Update VA Assistant
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditOpen(false)
                      setEditingVA(null)
                    }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Delete VA Assistant Confirmation Modal */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Delete VA Assistant</DialogTitle>
                </DialogHeader>
                {deletingVA && (
                  <div className="py-4">
                    <p className="text-muted-foreground mb-4">
                      Are you sure you want to delete <strong>{deletingVA.name}</strong>? This action cannot be undone.
                    </p>
                    <div className="flex gap-2">
                      <Button onClick={handleDeleteVA} variant="destructive" className="flex-1">
                        Delete VA Assistant
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setIsDeleteOpen(false)
                          setDeletingVA(null)
                        }}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="animate-fade-in space-y-6 mt-[27px]">
        {/* Stats Cards */}
        <div className="grid gap-[13px] md:grid-cols-5">
          <Card className="bg-[#ffffff] rounded-[12px] h-[129px] border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-[14px] text-[#000000] font-semibold">Total Users</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center ">
                <img src="../assets/images/total.svg" className="w-full h-full" />
              </div>
              <div className="text-[32px] text-[#000000] font-bold">{userStats.total}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#ffffff] rounded-[12px] h-[129px] border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-[14px] text-[#000000] font-semibold">Active Users</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center ">
                <img
                  src="../assets/images/Profile.svg"
                  className="w-full h-full bg-[#3373FE] text-[#3373FE] p-[8px] rounded-[8px]"
                />
              </div>
              <div className="text-[32px] text-[#000000] font-bold">{userStats.active}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#ffffff] rounded-[12px] h-[129px] border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-[14px] text-[#000000] font-semibold">Administrators</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <div className="w-9 h-9 bg-purple-50 rounded-lg flex items-center justify-center">
                <img
                  src="../assets/images/admin.svg"
                  className="w-full h-full bg-[#3373FE] text-white p-[8px] rounded-[8px]"
                />
              </div>
              <div className="text-[32px] text-[#000000] font-bold">{userStats.admins}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#ffffff] rounded-[12px] h-[129px] border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-[14px] text-[#000000] font-semibold">Contractors</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <div className="w-9 h-9 bg-orange-50 rounded-lg flex items-center justify-center">
                <img src="../assets/images/contractors.jpg" alt="" />
              </div>
              <div className="text-[32px] text-[#000000] font-bold">{userStats.technicians}</div>
            </CardContent>
          </Card>

          <Card className="bg-[#ffffff] rounded-[12px] h-[129px] border-none">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-[14px] text-[#000000] font-semibold">VA Assistants</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                <Users className="h-full w-full text-blue-600" />
              </div>
              <div className="text-[32px] text-[#000000] font-bold">{userStats.vaAssistants}</div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card className="glass-card border-border/50 shadow-card">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-[24px] font-semibold text-[#000000] flex items-center gap-3">
                  <div className="w-[22.86px] h-[22.86px] rounded-lg flex items-center justify-center">
                    <img src="../assets/images/3-User.svg" alt="" className="w-full h-full" />
                  </div>
                  Team Members
                </CardTitle>
                <CardDescription className="mt-[9px] text-[#6B7280] text-[14px] font-regular ml-[34px]">
                  Manage user accounts, roles, and permissions
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="min-h-[800px] flex flex-col">
            <div className="flex-1">
              <Table className="border-collapse [&_th]:border-b-0 w-full">
                <TableHeader className="bg-[#F6F7F9] [&_tr]:border-b-0">
                  <TableRow>
                    <TableHead className="rounded-l-[12px] text-[10px] font-bold uppercase text-[#6B7280]">
                      Avatar
                    </TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-[#6B7280]">Users</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-[#6B7280]">Email</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-[#6B7280]">Role</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-[#6B7280]">Last Login</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-[#6B7280]">Status</TableHead>
                    <TableHead className="rounded-r-[12px] text-[10px] font-bold uppercase text-[#6B7280]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="[&_tr]:border-b [&_tr:last-child]:border-b-0">
                  {currentRecords.map((user) => {
                    // Check if VA is not accepted yet
                    const isVANotAccepted =
                      user.userType === 'va_admin' &&
                      (user.status === 'pending' || user.status === 'rejected' || !user.status)

                    return (
                      <TableRow
                        key={user.id}
                        className={`transition-colors ${
                          isVANotAccepted ? 'bg-gray-50 opacity-60 hover:bg-gray-100' : 'hover:bg-muted/50'
                        }`}
                        title={isVANotAccepted ? 'VA not yet accepted - limited functionality' : ''}
                      >
                        <TableCell>
                          <Avatar className="h-8 w-8">
                            {user.avatar && <AvatarImage src={user.avatar} alt={user.name} />}
                            <AvatarFallback className="bg-primary text-white text-xs font-bold">
                              {user.name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                        </TableCell>
                        <TableCell className="text-[12px] font-medium text-[#0051FE]">
                          <div className="flex items-center gap-2">
                            {user.name}
                            {isVANotAccepted && (
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                Not Accepted
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-[12px] font-medium text-[#000000]">{user.email}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge
                              className="w-[112px] h-[31px] text-[12px] border-[1px] gap-[4px] border-[#0051FE] text-[#0051FE] font-bold rounded-[8px] pt-[6px] pl-[13px] pr-[13px] pb-[6px] text-center justify-center bg-white"
                              variant={getRoleBadgeVariant(user.role)}
                            >
                              {user.userType === 'admin'
                                ? user.role === 'owner'
                                  ? 'Owner'
                                  : user.role === 'va_admin'
                                    ? 'VA Admin'
                                    : 'Admin'
                                : user.userType === 'contractor'
                                  ? 'Contractor'
                                  : user.userType === 'va'
                                    ? 'VA Assistant'
                                    : user.role === 'owner'
                                      ? 'Owner'
                                      : user.role === 'va_admin'
                                        ? 'VA Admin'
                                        : user.role === 'technician'
                                          ? 'Technician'
                                          : 'User'}
                              <ChevronDown className="w-[16px] h-[16px] mr-[4px]" />
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-[12px] font-medium text-[#000000]">{user.lastLogin}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              user.userType === 'va_admin'
                                ? user.status === 'active' || user.status === 'approved'
                                  ? 'text-[#0051FE] bg-[#E0EAFE] rounded-[3.81px] gap-[3.81px] pt-[1px] pl-[7.62px] pr-[7.62px] pb-[1px] font-medium text-[12px]'
                                  : user.status === 'pending' || user.status === 'invited'
                                    ? 'text-[#FA7E16] bg-[#FFEEDF] rounded-[3.81px] gap-[3.81px] pt-[1px] pl-[7.62px] pr-[7.62px] pb-[1px] font-medium text-[12px]'
                                    : user.status === 'rejected'
                                      ? 'text-[#DC2626] bg-[#FEE2E2] rounded-[3.81px] gap-[3.81px] pt-[1px] pl-[7.62px] pr-[7.62px] pb-[1px] font-medium text-[12px]'
                                      : 'text-[#6B7280] bg-[#F3F4F6] rounded-[3.81px] gap-[3.81px] pt-[1px] pl-[7.62px] pr-[7.62px] pb-[1px] font-medium text-[12px]'
                                : (user.status === 'active' || !user.userType) && !user.isAdmin
                                  ? 'text-[#0051FE] bg-[#E0EAFE] rounded-[3.81px] gap-[3.81px] pt-[1px] pl-[7.62px] pr-[7.62px] pb-[1px] font-medium text-[12px]'
                                  : user.status === 'inactive' || user.status === 'pending'
                                    ? 'text-[#FA7E16] bg-[#FFEEDF] rounded-[3.81px] gap-[3.81px] pt-[1px] pl-[7.62px] pr-[7.62px] pb-[1px] font-medium text-[12px]'
                                    : 'text-[#0051FE] bg-[#E0EAFE] rounded-[3.81px] gap-[3.81px] pt-[1px] pl-[7.62px] pr-[7.62px] pb-[1px] font-medium text-[12px]'
                            }
                          >
                            {user.userType === 'va_admin'
                              ? user.status === 'active' || user.status === 'approved'
                                ? 'Active'
                                : user.status === 'pending' || user.status === 'invited'
                                  ? 'Invited'
                                  : user.status === 'rejected'
                                    ? 'Rejected'
                                    : 'Not Set'
                              : user.userType === 'contractor'
                                ? user.status === 'approved'
                                  ? 'Approved'
                                  : user.status === 'rejected'
                                    ? 'Rejected'
                                    : user.status === 'pending'
                                      ? 'Pending'
                                      : 'Pending'
                                : user.isAdmin
                                  ? user.status.charAt(0).toUpperCase() + user.status.slice(1)
                                  : 'Active'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 p-0 hover:bg-transparent hover:scale-110"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="text-gray-600"
                                  >
                                    <circle cx="5" cy="12" r="1" />
                                    <circle cx="12" cy="12" r="1" />
                                    <circle cx="19" cy="12" r="1" />
                                  </svg>
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="place-items-center p-0">
                                <DropdownMenuItem onClick={() => openUserDetails(user)} className="cursor-pointer">
                                  View Details
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                <div className="text-sm text-[#6B7280]">
                  {/* Optional: Add showing X to Y of Z results if needed */}
                </div>
                <div className="flex items-center gap-1">
                  {/* First page button */}
                  <button
                    className="h-[28px] min-w-[32px] px-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    1
                  </button>
                  <button
                    className="h-[28px] w-[28px] rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  {/* Current page number */}
                  <button
                    className="h-[28px] min-w-[32px] px-2 rounded-lg bg-blue-600 text-white text-sm font-medium"
                    disabled
                  >
                    {currentPage}
                  </button>
                  <button
                    className="h-[28px] w-[28px] rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage >= totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  {/* Last page button */}
                  <button
                    className="h-[28px] min-w-[32px] px-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage >= totalPages}
                  >
                    {totalPages}
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* User Details Modal */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-muted/40 p-4 rounded-xl">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    {selectedUser.avatar && <AvatarImage src={selectedUser.avatar} alt={selectedUser.name} />}
                    <AvatarFallback className="bg-primary text-white text-lg font-bold">
                      {selectedUser.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-lg">{selectedUser.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {selectedUser.userType === 'admin'
                        ? 'Administrator'
                        : selectedUser.userType === 'contractor'
                          ? 'Contractor'
                          : selectedUser.userType === 'va'
                            ? 'VA Assistant'
                            : 'User'}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-10">
                  {/* Show Edit/Delete for VA users */}
                  {(selectedUser.userType === 'va' || selectedUser.userType === 'va_admin') && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleEditVA({
                            ...selectedUser,
                            status: selectedUser.status
                          })
                        }
                      >
                        Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteVAClick(selectedUser)}>
                        Delete
                      </Button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border">
                  <div className="text-xs text-muted-foreground mb-1">Email</div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" /> {selectedUser.email}
                  </div>
                </div>
                {selectedUser.phone && (
                  <div className="p-4 rounded-xl border">
                    <div className="text-xs text-muted-foreground mb-1">Phone Number</div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" /> {selectedUser.phone}
                    </div>
                  </div>
                )}
                {selectedUser.location && (
                  <div className="p-4 rounded-xl border">
                    <div className="text-xs text-muted-foreground mb-1">Location</div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" /> {selectedUser.location}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border">
                  <div className="text-xs text-muted-foreground mb-1">Role</div>
                  <div className="flex items-center gap-2">
                    {selectedUser.userType === 'admin' ? (
                      <Badge variant="destructive">{selectedUser.role === 'owner' ? 'Owner' : 'VA Admin'}</Badge>
                    ) : selectedUser.userType === 'contractor' ? (
                      <Badge variant="secondary">
                        {selectedUser.specializations && selectedUser.specializations.length > 0
                          ? selectedUser.specializations[0]
                          : 'Contractor'}
                      </Badge>
                    ) : (
                      <Badge variant="default">VA Assistant</Badge>
                    )}
                  </div>
                </div>
                <div className="p-4 rounded-xl border">
                  <div className="text-xs text-muted-foreground mb-1">Status</div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        selectedUser.userType === 'contractor'
                          ? selectedUser.status === 'approved'
                            ? 'default'
                            : selectedUser.status === 'rejected'
                              ? 'destructive'
                              : selectedUser.status === 'pending'
                                ? 'secondary'
                                : 'outline'
                          : selectedUser.status === 'active'
                            ? 'default'
                            : 'secondary'
                      }
                    >
                      {selectedUser.userType === 'contractor'
                        ? selectedUser.status === 'approved'
                          ? 'Approved'
                          : selectedUser.status === 'rejected'
                            ? 'Rejected'
                            : selectedUser.status === 'pending'
                              ? 'Pending'
                              : 'Unknown'
                        : selectedUser.status || 'Active'}
                    </Badge>
                  </div>
                </div>
                <div className="p-4 rounded-xl border">
                  <div className="text-xs text-muted-foreground mb-1">Last Login</div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" /> {selectedUser.lastLogin}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
