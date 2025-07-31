import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import * as turf from '@turf/turf';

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
  technician_id?: string;
}

interface Technician {
  id: string;
  name: string;
  availability_start: string;
  availability_end: string;
  home_base_lat: number;
  home_base_lng: number;
  current_lat?: number;
  current_lng?: number;
}

interface OptimizedRoute {
  technicianId: string;
  jobs: Job[];
  totalDistance: number;
  totalDuration: number;
  startTime: string;
  endTime: string;
  estimatedTravelTime: number;
}

interface RouteOptimizationEngineProps {
  jobs: Job[];
  technicians: Technician[];
  onRoutesOptimized: (routes: OptimizedRoute[]) => void;
}

export const RouteOptimizationEngine = ({ 
  jobs, 
  technicians, 
  onRoutesOptimized 
}: RouteOptimizationEngineProps) => {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizedRoutes, setOptimizedRoutes] = useState<OptimizedRoute[]>([]);

  // Calculate distance between two points using Turf.js
  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const from = turf.point([lng1, lat1]);
    const to = turf.point([lng2, lat2]);
    return turf.distance(from, to, { units: 'miles' });
  };

  // Calculate travel time based on distance (assuming average speed of 25 mph in urban areas)
  const calculateTravelTime = (distance: number): number => {
    const averageSpeed = 25; // mph
    return (distance / averageSpeed) * 60; // convert to minutes
  };

  // Solve Traveling Salesman Problem using nearest neighbor heuristic
  const optimizeJobSequence = (jobs: Job[], startLat: number, startLng: number): Job[] => {
    if (jobs.length <= 1) return jobs;

    const unvisited = [...jobs];
    const route: Job[] = [];
    let currentLat = startLat;
    let currentLng = startLng;

    while (unvisited.length > 0) {
      let nearestIndex = 0;
      let minDistance = Infinity;

      for (let i = 0; i < unvisited.length; i++) {
        const job = unvisited[i];
        if (!job.latitude || !job.longitude) continue;
        
        const distance = calculateDistance(
          currentLat,
          currentLng,
          job.latitude,
          job.longitude
        );

        if (distance < minDistance) {
          minDistance = distance;
          nearestIndex = i;
        }
      }

      const nextJob = unvisited.splice(nearestIndex, 1)[0];
      route.push(nextJob);
      currentLat = nextJob.latitude!;
      currentLng = nextJob.longitude!;
    }

    return route;
  };

  // Assign jobs to technicians based on proximity and availability
  const assignJobsToTechnicians = (jobs: Job[], technicians: Technician[]): OptimizedRoute[] => {
    const routes: OptimizedRoute[] = [];
    const unassignedJobs = [...jobs];

    // Sort jobs by priority (high -> medium -> low)
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    unassignedJobs.sort((a, b) => priorityOrder[b.priority as keyof typeof priorityOrder] - priorityOrder[a.priority as keyof typeof priorityOrder]);

    technicians.forEach(tech => {
      const techJobs: Job[] = [];
      let currentTime = new Date(`${new Date().toDateString()} ${tech.availability_start}`);
      const endTime = new Date(`${new Date().toDateString()} ${tech.availability_end}`);

      // Find jobs that this technician can handle
      for (let i = unassignedJobs.length - 1; i >= 0; i--) {
        const job = unassignedJobs[i];
        const jobTime = new Date(job.scheduled_date);
        const jobEndTime = new Date(jobTime.getTime() + (job.estimated_duration * 60000));

        // Check if job fits in technician's schedule
        if (jobTime >= currentTime && jobEndTime <= endTime) {
          techJobs.push(job);
          unassignedJobs.splice(i, 1);
          currentTime = jobEndTime;
        }
      }

      // Optimize job sequence for this technician
      const optimizedJobs = optimizeJobSequence(
        techJobs,
        tech.current_lat || tech.home_base_lat,
        tech.current_lng || tech.home_base_lng
      );

      // Calculate route metrics
      let totalDistance = 0;
      let totalDuration = 0;
      let estimatedTravelTime = 0;

      if (optimizedJobs.length > 0) {
        // Distance from home base to first job
        const firstJob = optimizedJobs[0];
        if (firstJob.latitude && firstJob.longitude) {
          totalDistance += calculateDistance(
            tech.home_base_lat,
            tech.home_base_lng,
            firstJob.latitude,
            firstJob.longitude
          );
        }

        // Distance between jobs
        for (let i = 0; i < optimizedJobs.length - 1; i++) {
          const currentJob = optimizedJobs[i];
          const nextJob = optimizedJobs[i + 1];
          
          if (currentJob.latitude && currentJob.longitude && nextJob.latitude && nextJob.longitude) {
            totalDistance += calculateDistance(
              currentJob.latitude,
              currentJob.longitude,
              nextJob.latitude,
              nextJob.longitude
            );
          }
        }

        // Calculate total duration and travel time
        totalDuration = optimizedJobs.reduce((sum, job) => sum + job.estimated_duration, 0);
        estimatedTravelTime = calculateTravelTime(totalDistance);
      }

      routes.push({
        technicianId: tech.id,
        jobs: optimizedJobs,
        totalDistance,
        totalDuration,
        startTime: tech.availability_start,
        endTime: tech.availability_end,
        estimatedTravelTime
      });
    });

    return routes;
  };

  // Main optimization function
  const optimizeRoutes = async () => {
    setIsOptimizing(true);
    
    try {
      // Filter jobs that need routing (scheduled status)
      const routableJobs = jobs.filter(job => 
        job.status === 'scheduled' && 
        job.latitude && 
        job.longitude
      );

      // Assign and optimize routes
      const routes = assignJobsToTechnicians(routableJobs, technicians);
      
      // Save optimized routes to database
      for (const route of routes) {
        try {
          const { error } = await supabase
            .from('jobs')
            .update({ 
              technician_id: route.technicianId,
              status: 'assigned' 
            })
            .in('id', route.jobs.map(job => job.id));

          if (error) {
            console.error('Error updating job assignments:', error);
          }
        } catch (error) {
          console.error('Error saving route:', error);
        }
      }

      setOptimizedRoutes(routes);
      onRoutesOptimized(routes);
    } catch (error) {
      console.error('Error optimizing routes:', error);
    } finally {
      setIsOptimizing(false);
    }
  };

  // Auto-optimize when jobs or technicians change
  useEffect(() => {
    if (jobs.length > 0 && technicians.length > 0) {
      optimizeRoutes();
    }
  }, [jobs, technicians]);

  return {
    optimizedRoutes,
    isOptimizing,
    optimizeRoutes
  };
};