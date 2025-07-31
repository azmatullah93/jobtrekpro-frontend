import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MapPin, 
  Clock, 
  Zap, 
  AlertTriangle,
  CheckCircle,
  User,
  Route,
  BarChart3
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface TechnicianRecommendation {
  id: string;
  name: string;
  avatar?: string;
  distance: number;
  travelTime: number;
  currentJobs: number;
  maxJobs: number;
  routeEfficiency: number;
  specialization: string;
  score: number;
  warnings: string[];
  hourlyRate?: number;
  homeBaseAddress: string;
}

interface SmartDispatchPanelProps {
  jobId: string;
  jobLocation: string;
  jobType: string;
  scheduledTime: Date;
  onAssignTechnician: (technicianId: string) => void;
  onClose: () => void;
}

const SmartDispatchPanel: React.FC<SmartDispatchPanelProps> = ({
  jobId,
  jobLocation,
  jobType,
  scheduledTime,
  onAssignTechnician,
  onClose
}) => {
  const [selectedTechnician, setSelectedTechnician] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<TechnicianRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Simple distance calculation (rough approximation)
  const calculateDistance = (address1: string, address2: string): number => {
    // This is a placeholder - in a real app you'd use Google Maps API or similar
    // For now, return a random distance between 1-20 miles
    return Math.round((Math.random() * 19 + 1) * 10) / 10;
  };

  const calculateTravelTime = (distance: number): number => {
    // Assume average speed of 30 mph in city
    return Math.round(distance * 2);
  };

  useEffect(() => {
    fetchContractorRecommendations();
  }, [jobLocation, jobType]);

  const fetchContractorRecommendations = async () => {
    try {
      setLoading(true);
      
      // Fetch approved contractors
      const { data: contractors, error } = await supabase
        .from('contractor_profiles')
        .select('*')
        .eq('status', 'approved');

      if (error) throw error;

      if (!contractors || contractors.length === 0) {
        toast({
          title: "No contractors available",
          description: "No approved contractors found for smart dispatch.",
          variant: "destructive"
        });
        setRecommendations([]);
        setLoading(false);
        return;
      }

      // Get current jobs for each contractor
      const contractorIds = contractors.map(c => c.user_id).filter(Boolean);
      const { data: currentJobs } = await supabase
        .from('jobs')
        .select('assigned_technician_id')
        .in('assigned_technician_id', contractorIds)
        .eq('status', 'in_progress');

      // Calculate recommendations
      const recs: TechnicianRecommendation[] = contractors.map(contractor => {
        const jobCount = currentJobs?.filter(job => job.assigned_technician_id === contractor.user_id).length || 0;
        const distance = contractor.home_base_address ? 
          calculateDistance(jobLocation, contractor.home_base_address) : 999;
        const travelTime = calculateTravelTime(distance);
        
        // Calculate score based on multiple factors
        let score = 100;
        
        // Distance penalty (closer is better)
        score -= Math.min(distance * 2, 30);
        
        // Job load penalty
        score -= jobCount * 10;
        
        // Specialization bonus
        const contractorSpecs = contractor.specializations || [];
        const hasMatchingSpec = contractorSpecs.some(spec => 
          spec.toLowerCase().includes(jobType.toLowerCase()) || 
          jobType.toLowerCase().includes(spec.toLowerCase())
        );
        if (hasMatchingSpec) score += 15;
        
        // No address penalty
        if (!contractor.home_base_address) score -= 50;
        
        score = Math.max(0, Math.min(100, score));

        const warnings: string[] = [];
        if (!contractor.home_base_address) warnings.push('No home base address');
        if (jobCount >= 4) warnings.push('High job load');
        if (distance > 20) warnings.push('Far from location');
        if (!hasMatchingSpec) warnings.push('Different specialization');

        return {
          id: contractor.user_id || contractor.id,
          name: `${contractor.first_name} ${contractor.last_name}`,
          distance,
          travelTime,
          currentJobs: jobCount,
          maxJobs: 4,
          routeEfficiency: Math.max(60, 100 - distance * 2),
          specialization: contractor.specializations?.[0] || 'General',
          score: Math.round(score),
          warnings,
          hourlyRate: contractor.hourly_rate,
          homeBaseAddress: contractor.home_base_address || 'Address not set'
        };
      });

      // Sort by score (highest first)
      recs.sort((a, b) => b.score - a.score);
      
      setRecommendations(recs);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      toast({
        title: "Error",
        description: "Failed to load contractor recommendations.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-green-100 text-green-800 border-green-300';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    return 'bg-red-100 text-red-800 border-red-300';
  };

  const handleAssign = () => {
    if (selectedTechnician) {
      onAssignTechnician(selectedTechnician);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Smart Dispatch Recommendations
            </CardTitle>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            <p><MapPin className="inline h-4 w-4 mr-1" />Job Location: {jobLocation}</p>
            <p><User className="inline h-4 w-4 mr-1" />Service Type: {jobType}</p>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p>Finding the best contractors...</p>
              </div>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="text-center p-8">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No contractors available</h3>
              <p className="text-muted-foreground">No approved contractors found for this job.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {recommendations.map((tech) => (
                <div
                  key={tech.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedTechnician === tech.id 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedTechnician(tech.id)}
                >
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={tech.avatar} alt={tech.name} />
                      <AvatarFallback>{tech.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                  
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-medium">{tech.name}</h4>
                          <p className="text-sm text-muted-foreground">{tech.specialization}</p>
                        </div>
                        <Badge className={getScoreBadgeColor(tech.score)}>
                          {tech.score}% Match
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{tech.distance} mi</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{tech.travelTime} min</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{tech.currentJobs}/{tech.maxJobs} jobs</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Route className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{tech.routeEfficiency}% efficient</span>
                        </div>
                      </div>
                      
                      {tech.warnings.length > 0 && (
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          <div className="flex flex-wrap gap-1">
                            {tech.warnings.map((warning, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {warning}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                        <div className="flex-1 bg-secondary h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all ${
                              tech.score >= 90 ? 'bg-green-500' :
                              tech.score >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${tech.score}%` }}
                          />
                        </div>
                        <span className={`text-sm font-medium ${getScoreColor(tech.score)}`}>
                          {tech.score}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
                <Button variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleAssign} 
                  disabled={!selectedTechnician}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="h-4 w-4" />
                  Assign Selected Technician
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SmartDispatchPanel;