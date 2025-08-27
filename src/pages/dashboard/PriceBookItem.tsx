import TinyClock from '@/components/icons/tiny-clock'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { usePriceBookItems } from '@/hooks/use-price-book'
import { ChartLine, CircleDollarSignIcon, Clock, Download, FileUp, Plus, Text } from 'lucide-react'
import { useParams } from 'react-router-dom'

interface PriceBookItem {
  id: string
  service_name: string
  description: string
  category: string
  base_price: number
  unit: string
  keywords: string[]
  labor_hours: number
  materials_cost: number
  markup_percentage: number
  is_active: boolean
}

const PriceBookItem = () => {
  const { id } = useParams()
  const { data: priceBookItems, isLoading, error } = usePriceBookItems(id)

  // const exportToCsv = () => {
  //   const headers = ['Service Name', 'Description', 'Category', 'Base Price', 'Unit', 'Keywords', 'Labor Hours', 'Materials Cost', 'Markup %'];
  //   const csvContent = [
  //     headers.join(','),
  //     ...filteredItems.map(item => [
  //       `"${item.service_name}"`,
  //       `"${item.description || ''}"`,
  //       `"${item.category}"`,
  //       item.base_price,
  //       `"${item.unit}"`,
  //       `"${(item.keywords && item.keywords.length > 0) ? item.keywords.join(';') : ''}"`,
  //       item.labor_hours,
  //       item.materials_cost,
  //       item.markup_percentage
  //     ].join(','))
  //   ].join('\n');

  //   const blob = new Blob([csvContent], { type: 'text/csv' });
  //   const url = window.URL.createObjectURL(blob);
  //   const a = document.createElement('a');
  //   a.href = url;
  //   a.download = 'price-book.csv';
  //   document.body.appendChild(a);
  //   a.click();
  //   document.body.removeChild(a);
  //   window.URL.revokeObjectURL(url);
  // };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading price book...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      <div className="flex justify-between">
        <div className="flex flex-col gap-y-2.5">
          <h1 className="text-3xl font-bold">Price Book Manager</h1>
          <p className="text-muted-foreground text-sm">Manage your services, pricing, and upload custom price books</p>
        </div>
        <div className="flex gap-x-4">
          <Button
            size="lg"
            className="px-3 gap-x-2 font-bold text-black bg-blue-100 border-2 border-primary hover:bg-blue-100 hover:border-transparent"
          >
            <Download className="size-5" />
            <span>Export CSV</span>
          </Button>
          <Button size="lg" className="px-3 gap-x-2 font-bold">
            <Plus className="size-5" />
            <span>Add Service</span>
          </Button>
        </div>
      </div>

      <Card className="mt-10">
        <CardHeader className="flex flex-row items-center">
          <div className="flex items-center gap-x-2">
            <TinyClock className="size-6 text-primary" />
            <h2 className="text-xl font-bold">Your Price Book Services</h2>
          </div>

          {/* <div className="relative flex bg-[#F5F8FF] border border-[#D1D5DB] items-center px-2 rounded-md max-w-xs w-full h-11">
            <Search className="absolute top-1/2 left-2 -translate-y-1/2 size-[1.125rem] text-muted-foreground shrink-0" />
            <Input
              placeholder="Search services..."
              className="bg-transparent border-none grow focus-visible:ring-0 focus-visible:ring-offset-0 rounded-none pl-6"
            />
            <Button className="shrink-0 py-0 px-2 w-20 h-7 rounded-full" size="icon">
              Search
            </Button>
          </div> */}
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-4">
          {priceBookItems.data.map((item) => (
            <div
              key={item.id}
              className="bg-[#F6F7F9] border border-[#D1D5DB] rounded-md p-3 flex gap-x-8 h-36 items-center"
            >
              <div className="aspect-video bg-muted-foreground/40 rounded-md overflow-hidden group h-full">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                  />
                )}
              </div>

              {/* Item Details */}
              <div className="flex flex-col gap-y-2 w-64">
                <h3 className="text-lg font-bold truncate">{item.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-3">{item.description}</p>
              </div>

              {/* Feature Grid */}
              <div className="w-96 grid grid-cols-3 gap-6">
                {/* Category */}
                <div className="flex gap-1.5">
                  <div className="shrink-0 mt-0.5">
                    <FileUp className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col gap-y-0.5">
                    <p className="font-bold">Cleaning</p>
                    <p className="text-xs text-muted-foreground">Category</p>
                  </div>
                </div>

                {/* Base Price */}
                <div className="flex gap-1.5">
                  <div className="shrink-0 mt-0.5">
                    <CircleDollarSignIcon className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col gap-y-0.5">
                    <p className="font-bold">${item.base_price}</p>
                    <p className="text-xs text-muted-foreground">Base Price</p>
                  </div>
                </div>

                {/* Keywords */}
                <div className="flex gap-1.5">
                  <div className="shrink-0 mt-0.5">
                    <Text className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col gap-y-0.5 max-w-full">
                    <p className="font-bold truncate">{item.keywords.join(', ')}</p>
                    <p className="text-xs text-muted-foreground">Keywords</p>
                  </div>
                </div>

                {/* Labor Hours */}
                <div className="flex gap-1.5">
                  <div className="shrink-0 mt-0.5">
                    <Clock className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col gap-y-0.5">
                    <p className="font-bold">{item.duration}h</p>
                    <p className="text-xs text-muted-foreground">Labor Hours</p>
                  </div>
                </div>

                {/* Materials Cost */}
                <div className="flex gap-1.5">
                  <div className="shrink-0 mt-0.5">
                    <CircleDollarSignIcon className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col gap-y-0.5">
                    <p className="font-bold">${item.materials_cost}</p>
                    <p className="text-xs text-muted-foreground">Materials Cost</p>
                  </div>
                </div>

                {/* Markup % */}
                <div className="flex gap-1.5">
                  <div className="shrink-0 mt-0.5">
                    <ChartLine className="size-5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col gap-y-0.5">
                    <p className="font-bold">{item.markup}%</p>
                    <p className="text-xs text-muted-foreground">Markup %</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-secondary/20">
      {/* Hero Section */}
      {/* <div className="relative overflow-hidden bg-gradient-hero rounded-3xl mx-6 mb-8 shadow-hero">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-secondary/20" />
        <div className="relative p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
                <BookOpen className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-card-foreground">Price Book Manager</h1>
                <p className="text-muted-foreground mt-1">
                  Manage your services, pricing, and upload custom price books
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                // onClick={exportToCsv}
                className="bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/80 hover-scale shadow-sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button
                // onClick={() => setShowAddForm(true)}
                className="bg-gradient-primary hover:opacity-90 transition-all hover-scale shadow-glow text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </div>
          </div>
        </div>
      </div> */}

      <div className="animate-fade-in space-y-6 px-6">
        {/* Upload Section */}
        {/* <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-3 text-xl">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Upload className="h-5 w-5 text-blue-600" />
              </div>
              Upload Price Book
            </CardTitle>
            <CardDescription className="text-base">
              Import your existing price book from a CSV file. Include columns: Service Name, Description, Category,
              Base Price, Unit, Keywords (semicolon separated), Labor Hours, Materials Cost, Markup %
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Input
                type="file"
                accept=".csv"
                // onChange={handleFileUpload}
                // disabled={uploading}
                className="max-w-xs bg-background/50 border-border/50"
              />
              {uploading && (
              <div className="text-sm text-muted-foreground flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                Uploading...
              </div>
            )}
            </div>
            <div className="mt-4 p-6 bg-gradient-subtle rounded-xl border border-border/30">
              <h4 className="font-semibold mb-3 text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                CSV Format Example:
              </h4>
              <div className="bg-card/50 rounded-lg p-4 border border-border/30">
                <code className="text-sm text-muted-foreground font-mono">
                  Service Name,Description,Category,Base Price,Unit,Keywords,Labor Hours,Materials Cost,Markup %<br />
                  Toilet Repair,Fix running toilet,Plumbing,85,each,toilet;plumbing;repair,1,25,15
                </code>
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Add/Edit Form */}
        {/* {showAddForm && (
        <Card className="glass-card border-border/50 shadow-glow">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Plus className="h-5 w-5 text-green-600" />
                </div>
                {editingItem ? 'Edit Service' : 'Add New Service'}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={resetForm} className="hover:bg-destructive/10 hover:text-destructive">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Service Name *</Label>
                <Input
                  value={formData.service_name}
                  onChange={(e) => setFormData(prev => ({...prev, service_name: e.target.value}))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Input
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({...prev, category: e.target.value}))}
                  placeholder="e.g., Plumbing, HVAC, Electrical"
                />
              </div>

              <div className="space-y-2">
                <Label>Base Price ($) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.base_price}
                  onChange={(e) => setFormData(prev => ({...prev, base_price: e.target.value}))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Unit</Label>
                <Select value={formData.unit} onValueChange={(value) => setFormData(prev => ({...prev, unit: value}))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="each">Each</SelectItem>
                    <SelectItem value="hour">Hour</SelectItem>
                    <SelectItem value="sqft">Square Foot</SelectItem>
                    <SelectItem value="linear_ft">Linear Foot</SelectItem>
                    <SelectItem value="visit">Visit</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Labor Hours</Label>
                <Input
                  type="number"
                  step="0.25"
                  value={formData.labor_hours}
                  onChange={(e) => setFormData(prev => ({...prev, labor_hours: e.target.value}))}
                />
              </div>

              <div className="space-y-2">
                <Label>Materials Cost ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.materials_cost}
                  onChange={(e) => setFormData(prev => ({...prev, materials_cost: e.target.value}))}
                />
              </div>

              <div className="space-y-2">
                <Label>Markup Percentage (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.markup_percentage}
                  onChange={(e) => setFormData(prev => ({...prev, markup_percentage: e.target.value}))}
                />
              </div>

              <div className="space-y-2">
                <Label>Keywords (comma separated)</Label>
                <Input
                  value={formData.keywords}
                  onChange={(e) => setFormData(prev => ({...prev, keywords: e.target.value}))}
                  placeholder="toilet, plumbing, repair, fix"
                />
              </div>

              <div className="col-span-2 space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({...prev, description: e.target.value}))}
                  rows={2}
                />
              </div>

              <div className="col-span-2 flex gap-2">
                <Button type="submit">
                  <Save className="h-4 w-4 mr-2" />
                  {editingItem ? 'Update Service' : 'Add Service'}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )} */}

        {/* Filters */}
        <div className="flex gap-4 items-center">
          {/* <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search services..."
                // value={searchTerm}
                // onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div> */}
          {/* <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select> */}
        </div>

        {/* Price Book Table */}
        {/* <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Your Price Book ({priceBooks?.data.length} services)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {priceBooks?.data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No services in your price book yet.</p>
              <p className="text-sm">Add services manually or upload a CSV file to get started.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Labor</TableHead>
                  <TableHead>Materials</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {priceBooks?.data.map((item) => {
                  const basePrice = item.base_price || 0;
                  const markupPercentage = item.markup_percentage || 0;
                  const materialsCost = item.materials_cost || 0;
                  const laborHours = item.labor_hours || 0;
                  const totalPrice = basePrice + (basePrice * markupPercentage / 100);

                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.name}</div>
                          {item.description && (
                            <div className="text-sm text-muted-foreground">{item.description}</div>
                          )}
                          {item.keywords && item.keywords.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {item.keywords.slice(0, 3).map((keyword, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {keyword}
                                </Badge>
                              ))}
                              {item.keywords.length > 3 && (
                                <Badge variant="secondary" className="text-xs">
                                  +{item.keywords.length - 3}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{item.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          {basePrice.toFixed(2)}
                          <span className="text-xs text-muted-foreground">/{item.unit}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {laborHours}h
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Package className="h-3 w-3" />
                          ${materialsCost.toFixed(2)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-semibold text-primary">
                          ${totalPrice.toFixed(2)}
                          {markupPercentage > 0 && (
                            <div className="text-xs text-muted-foreground">
                              +{markupPercentage}%
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card> */}
      </div>
    </div>
  )
}

export default PriceBookItem
