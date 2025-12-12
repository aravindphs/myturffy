import React, { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

const AnnouncementBanner = () => {
    const [announcement, setAnnouncement] = useState(null);

    useEffect(() => {
        fetchAnnouncement();
    }, []);

    const fetchAnnouncement = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/admin/active-announcement');
            const data = await res.json();
            if (res.ok && data) {
                setAnnouncement(data);
            }
        } catch (err) {
            console.error("Failed to fetch announcement");
        }
    };

    if (!announcement || !announcement.isActive) return null;

    return (
        <div className="bg-dark text-white py-3 px-4 shadow-lg border-b-2 border-primary flex items-center justify-center text-center animate-in slide-in-from-top-2 relative z-50">
            <AlertTriangle className="w-5 h-5 mr-3 animate-pulse text-yellow-400" />
            <span className="font-medium text-sm md:text-base tracking-wide flex items-center gap-2">
                <span className="bg-primary/20 text-primary px-2 py-0.5 rounded text-xs font-bold uppercase hidden md:inline-block">Update</span>
                {announcement.message}
            </span>
        </div>
    );
};

export default AnnouncementBanner;
