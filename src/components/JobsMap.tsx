import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Job } from '../types';

interface JobsMapProps {
  jobs: Job[];
  onSelectJob: (jobId: string) => void;
  heightClass?: string;
}

export const JobsMap: React.FC<JobsMapProps> = ({
  jobs,
  onSelectJob,
  heightClass = 'h-80',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [12.311, 76.625], // Mysuru, Karnataka center
      zoom: 12,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    const bounds: L.LatLngExpression[] = [];

    jobs.forEach((job) => {
      if (!job.latitude || !job.longitude) return;
      const latLng: L.LatLngExpression = [job.latitude, job.longitude];
      bounds.push(latLng);

      const pinIcon = L.divIcon({
        className: 'kaamconnect-map-pin',
        html: `<div style="background:#0F294A;color:#fff;padding:3px 7px;border-radius:6px;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.28);white-space:nowrap;">₹${job.dailyWage}</div>`,
        iconSize: [52, 26],
        iconAnchor: [26, 13],
      });

      const marker = L.marker(latLng, { icon: pinIcon }).addTo(layer);

      const popupEl = document.createElement('div');
      popupEl.style.minWidth = '180px';

      const titleEl = document.createElement('div');
      titleEl.style.fontWeight = '700';
      titleEl.style.color = '#0F294A';
      titleEl.style.fontSize = '13px';
      titleEl.textContent = job.title;

      const locEl = document.createElement('div');
      locEl.style.fontSize = '12px';
      locEl.style.color = '#475569';
      locEl.style.marginTop = '2px';
      locEl.textContent = `${job.jobLocation} · ₹${job.dailyWage}/day`;

      const btnEl = document.createElement('button');
      btnEl.type = 'button';
      btnEl.textContent = 'View Job Details';
      btnEl.style.marginTop = '8px';
      btnEl.style.padding = '5px 10px';
      btnEl.style.backgroundColor = '#16A34A';
      btnEl.style.color = '#ffffff';
      btnEl.style.borderRadius = '6px';
      btnEl.style.fontSize = '12px';
      btnEl.style.fontWeight = '600';
      btnEl.style.cursor = 'pointer';
      btnEl.style.border = 'none';
      btnEl.onclick = () => onSelectJob(job.id);

      popupEl.appendChild(titleEl);
      popupEl.appendChild(locEl);
      popupEl.appendChild(btnEl);

      marker.bindPopup(popupEl);
    });

    if (bounds.length > 0) {
      map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 13 });
    }
  }, [jobs, onSelectJob]);

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-100">
      <div ref={containerRef} className={`w-full ${heightClass}`} />
    </div>
  );
};
