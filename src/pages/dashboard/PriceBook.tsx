import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { 
  Upload, 
  Plus, 
  Edit, 
  Trash2, 
  Download, 
  Search,
  DollarSign,
  Clock,
  Package,
  BookOpen,
  FileText,
  Save,
  X
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface PriceBookItem {
  id: string;
  service_name: string;
  description: string;
  category: string;
  base_price: number;
  unit: string;
  keywords: string[];
  labor_hours: number;
  materials_cost: number;
  markup_percentage: number;
  is_active: boolean;
}

const PriceBookManager = () => {
  const { user } = useAuth();
  const [priceBook, setPriceBook] = useState<PriceBookItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<PriceBookItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<PriceBookItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    service_name: '',
    description: '',
    category: '',
    base_price: '',
    unit: 'each',
    keywords: '',
    labor_hours: '',
    materials_cost: '',
    markup_percentage: '0'
  });

  useEffect(() => {
    if (user?.id) {
      fetchPriceBook();
    }
  }, [user?.id]);

  useEffect(() => {
    filterItems();
  }, [priceBook, searchTerm, categoryFilter]);

  const fetchPriceBook = async () => {
    setLoading(true);
    
    try {
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
      if (authError || !authUser) {
        console.error('Authentication error:', authError);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('price_book')
        .select('*')
        .eq('user_id', authUser.id)
        .order('service_name');

      if (error) throw error;
      setPriceBook(data || []);
    } catch (error) {
      console.error('Error fetching price book:', error);
      toast({
        title: "Error",
        description: "Failed to load price book. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    let filtered = priceBook;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.keywords && item.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm.toLowerCase())))
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter);
    }

    setFilteredItems(filtered);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({
        title: "Invalid File",
        description: "Please upload a CSV file.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

      // Expected headers: service_name, description, category, base_price, unit, keywords, labor_hours, materials_cost, markup_percentage
      console.log('CSV Headers found:', headers); // Debug log
      
      const requiredHeaders = ['service_name', 'base_price'];
      const hasRequiredHeaders = requiredHeaders.every(header => {
        const found = headers.some(h => 
          h.includes(header.replace('_', ' ')) || 
          h.includes(header) ||
          h.includes('service') && h.includes('name') ||
          h.includes('price')
        );
        console.log(`Looking for '${header}', found: ${found}`); // Debug log
        return found;
      });

      if (!hasRequiredHeaders) {
        toast({
          title: "Invalid CSV Format",
          description: "CSV must include at least 'Service Name' and 'Base Price' columns.",
          variant: "destructive",
        });
        return;
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const newItems = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
        const item: any = { user_id: user.id };
        
        console.log(`Processing row ${i}: ${values}`); // Debug log

        headers.forEach((header, index) => {
          const value = values[index] || '';
          
          if (header.includes('service') && (header.includes('name') || header.includes('item'))) {
            item.service_name = value;
          } else if (header.includes('description') || header.includes('desc')) {
            item.description = value;
          } else if (header.includes('category') || header.includes('type')) {
            item.category = value || 'General';
          } else if (header.includes('price') || header.includes('cost') || header.includes('rate')) {
            const numValue = parseFloat(value.replace(/[$,]/g, ''));
            item.base_price = isNaN(numValue) ? 0 : numValue;
          } else if (header.includes('unit')) {
            item.unit = value || 'each';
          } else if (header.includes('keyword') || header.includes('tag')) {
            item.keywords = value ? value.split(/[;,]/).map(k => k.trim()).filter(k => k) : [];
          } else if (header.includes('labor') || header.includes('hours') || header.includes('time')) {
            item.labor_hours = parseFloat(value) || 0;
          } else if (header.includes('material')) {
            item.materials_cost = parseFloat(value) || 0;
          } else if (header.includes('markup') || header.includes('margin')) {
            item.markup_percentage = parseFloat(value) || 0;
          }
        });
        
        console.log('Parsed item:', item); // Debug log

        if (item.service_name && item.service_name.trim() && item.base_price >= 0) {
          newItems.push(item);
        } else {
          console.log('Rejected row:', { service_name: item.service_name, base_price: item.base_price });
        }
      }

      if (newItems.length === 0) {
        toast({
          title: "No Valid Data",
          description: "No valid services found in the CSV file.",
          variant: "destructive",
        });
        return;
      }

      const { error } = await supabase
        .from('price_book')
        .insert(newItems);

      if (error) throw error;

      toast({
        title: "Upload Successful",
        description: `Imported ${newItems.length} services to your price book.`,
      });

      fetchPriceBook();
    } catch (error) {
      console.error('Error uploading file:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to import price book. Please check the file format.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const itemData = {
        service_name: formData.service_name,
        description: formData.description,
        category: formData.category || 'General',
        base_price: parseFloat(formData.base_price),
        unit: formData.unit,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(k => k),
        labor_hours: parseFloat(formData.labor_hours) || 0,
        materials_cost: parseFloat(formData.materials_cost) || 0,
        markup_percentage: parseFloat(formData.markup_percentage) || 0,
        user_id: user.id
      };

      let error;
      if (editingItem) {
        ({ error } = await supabase
          .from('price_book')
          .update(itemData)
          .eq('id', editingItem.id));
      } else {
        ({ error } = await supabase
          .from('price_book')
          .insert(itemData));
      }

      if (error) throw error;

      toast({
        title: editingItem ? "Service Updated" : "Service Added",
        description: `${formData.service_name} has been ${editingItem ? 'updated' : 'added'} to your price book.`,
      });

      resetForm();
      fetchPriceBook();
    } catch (error) {
      console.error('Error saving service:', error);
      toast({
        title: "Error",
        description: "Failed to save service. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (item: PriceBookItem) => {
    setEditingItem(item);
    setFormData({
      service_name: item.service_name,
      description: item.description || '',
      category: item.category,
      base_price: item.base_price.toString(),
      unit: item.unit,
      keywords: (item.keywords && item.keywords.length > 0) ? item.keywords.join(', ') : '',
      labor_hours: item.labor_hours.toString(),
      materials_cost: item.materials_cost.toString(),
      markup_percentage: item.markup_percentage.toString()
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('price_book')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Service Deleted",
        description: "Service has been removed from your price book.",
      });

      fetchPriceBook();
    } catch (error) {
      console.error('Error deleting service:', error);
      toast({
        title: "Error",
        description: "Failed to delete service. Please try again.",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      service_name: '',
      description: '',
      category: '',
      base_price: '',
      unit: 'each',
      keywords: '',
      labor_hours: '',
      materials_cost: '',
      markup_percentage: '0'
    });
    setEditingItem(null);
    setShowAddForm(false);
  };

  const exportToCsv = () => {
    const headers = ['Service Name', 'Description', 'Category', 'Base Price', 'Unit', 'Keywords', 'Labor Hours', 'Materials Cost', 'Markup %'];
    const csvContent = [
      headers.join(','),
      ...filteredItems.map(item => [
        `"${item.service_name}"`,
        `"${item.description || ''}"`,
        `"${item.category}"`,
        item.base_price,
        `"${item.unit}"`,
        `"${(item.keywords && item.keywords.length > 0) ? item.keywords.join(';') : ''}"`,
        item.labor_hours,
        item.materials_cost,
        item.markup_percentage
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'price-book.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const categories = [...new Set(priceBook.map(item => item.category))];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading price book...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-secondary/20">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-hero rounded-3xl mx-6 mb-8 shadow-hero">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-secondary/20" />
        <div className="relative p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-glow">
                <BookOpen className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-card-foreground">Price Book Manager</h1>
                <p className="text-muted-foreground mt-1">Manage your services, pricing, and upload custom price books</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={exportToCsv}
                className="bg-card/50 backdrop-blur-sm border-border/50 hover:bg-card/80 hover-scale shadow-sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
              <Button 
                onClick={() => setShowAddForm(true)}
                className="bg-gradient-primary hover:opacity-90 transition-all hover-scale shadow-glow text-white"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="animate-fade-in space-y-6 px-6">

      {/* Upload Section */}
      <Card className="glass-card hover:shadow-glow transition-all duration-300 border-border/50">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
              <Upload className="h-5 w-5 text-blue-600" />
            </div>
            Upload Price Book
          </CardTitle>
          <CardDescription className="text-base">
            Import your existing price book from a CSV file. Include columns: Service Name, Description, Category, Base Price, Unit, Keywords (semicolon separated), Labor Hours, Materials Cost, Markup %
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={uploading}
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
                Service Name,Description,Category,Base Price,Unit,Keywords,Labor Hours,Materials Cost,Markup %<br/>
                Toilet Repair,Fix running toilet,Plumbing,85,each,toilet;plumbing;repair,1,25,15
              </code>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Form */}
      {showAddForm && (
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
      )}

      {/* Filters */}
      <div className="flex gap-4 items-center">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(category => (
              <SelectItem key={category} value={category}>{category}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Book Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Your Price Book ({filteredItems.length} services)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredItems.length === 0 ? (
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
                {filteredItems.map((item) => {
                  const basePrice = item.base_price || 0;
                  const markupPercentage = item.markup_percentage || 0;
                  const materialsCost = item.materials_cost || 0;
                  const laborHours = item.labor_hours || 0;
                  const totalPrice = basePrice + (basePrice * markupPercentage / 100);
                  
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.service_name}</div>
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
      </Card>
      </div>
    </div>
  );
};

export default PriceBookManager;