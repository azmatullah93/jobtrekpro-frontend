import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  DollarSign, 
  Clock, 
  Package,
  Loader2,
  Plus,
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
}

interface PriceBookSearchProps {
  onServiceSelect: (service: PriceBookItem) => void;
  selectedServices: PriceBookItem[];
  onRemoveService: (serviceId: string) => void;
}

const PriceBookSearch: React.FC<PriceBookSearchProps> = ({ 
  onServiceSelect, 
  selectedServices,
  onRemoveService 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<PriceBookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const searchServices = async () => {
      if (searchTerm.length < 2) {
        setSearchResults([]);
        setShowResults(false);
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('price_book')
          .select('*')
          .or(`service_name.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,keywords.cs.{${searchTerm.toLowerCase()}}`)
          .eq('is_active', true)
          .order('service_name')
          .limit(10);

        if (error) throw error;

        setSearchResults(data || []);
        setShowResults(true);
      } catch (error) {
        console.error('Error searching price book:', error);
        toast({
          title: "Search Error",
          description: "Failed to search price book. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    const debounceTimeout = setTimeout(searchServices, 300);
    return () => clearTimeout(debounceTimeout);
  }, [searchTerm, toast]);

  const handleServiceSelect = (service: PriceBookItem) => {
    // Check if service is already selected
    if (selectedServices.some(s => s.id === service.id)) {
      toast({
        title: "Service Already Added",
        description: "This service is already in your job.",
        variant: "destructive",
      });
      return;
    }

    onServiceSelect(service);
    setSearchTerm('');
    setShowResults(false);
    setSearchResults([]);
  };

  const getTotalCost = (service: PriceBookItem) => {
    const markup = service.base_price * (service.markup_percentage / 100);
    return service.base_price + markup;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="space-y-4">
      {/* Search Input */}
      <div className="relative">
        <Label htmlFor="service-search">Search Services & Pricing</Label>
        <div className="relative mt-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="service-search"
            type="text"
            placeholder="Type service keywords (e.g., 'toilet repair', 'hvac filter')"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-10"
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin" />
          )}
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <Card className="absolute z-50 w-full mt-1 max-h-64 overflow-y-auto border shadow-lg">
            <CardContent className="p-0">
              {searchResults.map((service) => (
                <div
                  key={service.id}
                  className="p-3 hover:bg-muted cursor-pointer border-b last:border-b-0"
                  onClick={() => handleServiceSelect(service)}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{service.service_name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {service.description}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {service.category}
                        </Badge>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {service.labor_hours}h
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Package className="h-3 w-3" />
                          {formatCurrency(service.materials_cost)}
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-3">
                      <div className="font-semibold text-primary">
                        {formatCurrency(getTotalCost(service))}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        per {service.unit}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* No Results */}
        {showResults && searchResults.length === 0 && searchTerm.length >= 2 && !loading && (
          <Card className="absolute z-50 w-full mt-1 border shadow-lg">
            <CardContent className="p-3 text-center text-muted-foreground">
              No services found for "{searchTerm}"
            </CardContent>
          </Card>
        )}
      </div>

      {/* Selected Services */}
      {selectedServices.length > 0 && (
        <div className="space-y-2">
          <Label>Selected Services</Label>
          <div className="space-y-2">
            {selectedServices.map((service) => (
              <Card key={service.id} className="border">
                <CardContent className="p-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h5 className="font-medium text-sm">{service.service_name}</h5>
                        <Badge variant="outline" className="text-xs">
                          {service.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {service.description}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {service.labor_hours} hours
                        </span>
                        <span className="flex items-center gap-1">
                          <Package className="h-3 w-3" />
                          Materials: {formatCurrency(service.materials_cost)}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-3 w-3" />
                          Per {service.unit}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="font-semibold text-primary">
                          {formatCurrency(getTotalCost(service))}
                        </div>
                        {service.markup_percentage > 0 && (
                          <div className="text-xs text-muted-foreground">
                            +{service.markup_percentage}% markup
                          </div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveService(service.id)}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {/* Total */}
            <Card className="border-primary">
              <CardContent className="p-3">
                <div className="flex justify-between items-center font-semibold">
                  <span>Total Estimated Cost:</span>
                  <span className="text-primary text-lg">
                    {formatCurrency(
                      selectedServices.reduce((total, service) => total + getTotalCost(service), 0)
                    )}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Total Labor Hours: {selectedServices.reduce((total, service) => total + service.labor_hours, 0)}h
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default PriceBookSearch;