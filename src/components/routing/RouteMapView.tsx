import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Clock, Route } from 'lucide-react';

// Note: In production, this should be stored in Supabase Edge Function Secrets
const MAPBOX_ACCESS_TOKEN = 'pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjbGZpcjY1c2wwZGNjM3JwNzZ3NjJsemVvIn0.example';

interface Job {
  id: string;
  title: string;
  location: string;
  latitude?: number;
  longitude?: number;
  scheduled_date: string;
  estimated_duration: number;
  status: string;
  priority: string;
  client_name?: string;
  technician_id?: string;
}

interface RouteMapViewProps {
  jobs: Job[];
  technicians: any[];
  selectedTechnician?: string;
  onTechnicianSelect: (techId: string) => void;
  onJobClick: (job: Job) => void;
}

export const RouteMapView = ({ 
  jobs, 
  technicians, 
  selectedTechnician,
  onTechnicianSelect,
  onJobClick 
}: RouteMapViewProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const routeSource = useRef<string | null>(null);
  const [mapboxToken, setMapboxToken] = useState(MAPBOX_ACCESS_TOKEN);
  const [tokenInput, setTokenInput] = useState('');
  const [showTokenInput, setShowTokenInput] = useState(false);

  // Status colors
  const statusColors = {
    scheduled: '#3B82F6',
    'in-progress': '#F59E0B',
    completed: '#10B981',
    cancelled: '#EF4444'
  };

  const priorityColors = {
    high: '#DC2626',
    medium: '#F59E0B',
    low: '#10B981'
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapboxToken) return;

    mapboxgl.accessToken = mapboxToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: [-74.5, 40],
      zoom: 9
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Add geolocate control
    map.current.addControl(
      new mapboxgl.GeolocateControl({
        positionOptions: {
          enableHighAccuracy: true
        },
        trackUserLocation: true,
        showUserHeading: true
      }),
      'top-right'
    );

    return () => {
      map.current?.remove();
    };
  }, [mapboxToken]);

  // Update markers when jobs or selected technician changes
  useEffect(() => {
    if (!map.current) return;

    // Clear existing markers
    markers.current.forEach(marker => marker.remove());
    markers.current = [];

    // Filter jobs for selected technician
    const filteredJobs = selectedTechnician 
      ? jobs.filter(job => job.technician_id === selectedTechnician)
      : jobs;

    // Add job markers
    filteredJobs.forEach((job, index) => {
      if (!job.latitude || !job.longitude) return;

      // Create marker element
      const el = document.createElement('div');
      el.className = 'route-marker';
      el.style.cssText = `
        width: 32px;
        height: 32px;
        background-color: ${statusColors[job.status as keyof typeof statusColors] || '#6B7280'};
        border: 3px solid ${priorityColors[job.priority as keyof typeof priorityColors] || '#6B7280'};
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 12px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      `;
      el.textContent = (index + 1).toString();

      // Create popup
      const popup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false
      });

      // Add marker to map
      const marker = new mapboxgl.Marker(el)
        .setLngLat([job.longitude, job.latitude])
        .setPopup(popup)
        .addTo(map.current!);

      // Add click event
      el.addEventListener('click', () => {
        onJobClick(job);
        
        // Update popup content
        popup.setHTML(`
          <div class="p-3 min-w-64">
            <h3 class="font-semibold text-sm mb-2">${job.title}</h3>
            <p class="text-xs text-gray-600 mb-1">${job.location}</p>
            <div class="flex items-center gap-2 mb-2">
              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium" 
                    style="background-color: ${statusColors[job.status as keyof typeof statusColors]}20; 
                           color: ${statusColors[job.status as keyof typeof statusColors]}">
                ${job.status.replace('-', ' ')}
              </span>
              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                    style="background-color: ${priorityColors[job.priority as keyof typeof priorityColors]}20; 
                           color: ${priorityColors[job.priority as keyof typeof priorityColors]}">
                ${job.priority} priority
              </span>
            </div>
            <p class="text-xs text-gray-500">
              Duration: ${job.estimated_duration} min
            </p>
            ${job.client_name ? `<p class="text-xs text-gray-500">Client: ${job.client_name}</p>` : ''}
          </div>
        `);
      });

      markers.current.push(marker);
    });

    // Fit map to show all markers
    if (filteredJobs.length > 0) {
      const bounds = new mapboxgl.LngLatBounds();
      filteredJobs.forEach(job => {
        if (job.latitude && job.longitude) {
          bounds.extend([job.longitude, job.latitude]);
        }
      });
      map.current.fitBounds(bounds, { padding: 50 });
    }

    // Draw route if technician is selected
    if (selectedTechnician && filteredJobs.length > 1) {
      drawRoute(filteredJobs);
    }
  }, [jobs, selectedTechnician]);

  // Draw route between jobs
  const drawRoute = async (jobs: Job[]) => {
    if (!map.current || jobs.length < 2) return;

    // Remove existing route
    if (routeSource.current && map.current.getSource(routeSource.current)) {
      map.current.removeLayer(`route-${routeSource.current}`);
      map.current.removeSource(routeSource.current);
    }

    // Create coordinates array
    const coordinates = jobs.map(job => [job.longitude, job.latitude]);

    // Create route source
    const sourceId = `route-${Date.now()}`;
    map.current.addSource(sourceId, {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates
        }
      }
    });

    // Add route layer
    map.current.addLayer({
      id: `route-${sourceId}`,
      type: 'line',
      source: sourceId,
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': '#3B82F6',
        'line-width': 4,
        'line-opacity': 0.8
      }
    });

    routeSource.current = sourceId;
  };

  // Handle token input
  const handleTokenSubmit = () => {
    if (tokenInput.trim()) {
      setMapboxToken(tokenInput.trim());
      setShowTokenInput(false);
    }
  };

  if (!mapboxToken || mapboxToken === MAPBOX_ACCESS_TOKEN) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <MapPin className="h-12 w-12 text-muted-foreground mx-auto" />
            <h3 className="text-lg font-semibold">Map Configuration Required</h3>
            <p className="text-sm text-muted-foreground">
              Please enter your Mapbox access token to enable map functionality.
            </p>
            
            {!showTokenInput ? (
              <Button onClick={() => setShowTokenInput(true)}>
                Configure Map
              </Button>
            ) : (
              <div className="space-y-3">
                <input
                  type="password"
                  placeholder="Enter your Mapbox access token"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
                <div className="flex gap-2 justify-center">
                  <Button onClick={handleTokenSubmit} size="sm">
                    Save Token
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowTokenInput(false)}
                  >
                    Cancel
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Get your free token at{' '}
                  <a 
                    href="https://mapbox.com/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    mapbox.com
                  </a>
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Map Controls */}
      <div className="flex items-center gap-4">
        <Select value={selectedTechnician} onValueChange={onTechnicianSelect}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select technician" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Technicians</SelectItem>
            {technicians.map(tech => (
              <SelectItem key={tech.id} value={tech.id}>
                {tech.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            Scheduled
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <div className="w-3 h-3 bg-yellow-500 rounded-full" />
            In Progress
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            Completed
          </Badge>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative">
        <div ref={mapContainer} className="w-full h-96 rounded-lg shadow-lg" />
        
        {/* Map Legend */}
        <div className="absolute bottom-4 left-4 bg-white p-3 rounded-lg shadow-lg">
          <h4 className="font-semibold text-sm mb-2">Priority Levels</h4>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-4 border-2 border-red-600 rounded-full" />
              High Priority
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-4 border-2 border-yellow-600 rounded-full" />
              Medium Priority
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-4 border-2 border-green-600 rounded-full" />
              Low Priority
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};