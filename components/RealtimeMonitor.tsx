import React from 'react';
import { useData } from '../contexts/DataProvider';
import { View } from '../types';
import { DesktopComputerIcon, FireIcon } from './Icons';

interface RealtimeMonitorProps {
    onNavigate: (view: View, contextId?: string) => void;
}

const RealtimeMonitor: React.FC<RealtimeMonitorProps> = ({ onNavigate }) => {
    const { onlineUsers, platformHotspots } = useData();

    return (
        <div className="grid lg:grid-cols-3 gap-6 h-full">
            {/* Live User Feed */}
            <div className="lg:col-span-2 glass-card p-4 flex flex-col">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <DesktopComputerIcon className="w-6 h-6 text-green-400"/>
                    Live User Feed ({onlineUsers.length} Online)
                </h3>
                <div className="flex-grow overflow-y-auto space-y-3 pr-2">
                    {onlineUsers.length > 0 ? onlineUsers.map(user => (
                        <div key={user.id} className="flex items-center gap-4 p-3 bg-slate-800/50 rounded-lg">
                            <img src={user.profile_picture_url} alt={user.full_name} className="w-10 h-10 rounded-full" />
                            <div className="flex-grow">
                                <p className="font-semibold text-slate-100">{user.full_name}</p>
                                <p className="text-xs text-slate-400">{user.institution}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-medium text-purple-300">{user.activity?.viewName || 'Idle'}</p>
                                <p className="text-xs text-slate-500">Current Activity</p>
                            </div>
                            <button onClick={() => onNavigate('profile', user.id)} className="text-xs font-semibold text-blue-400 hover:underline">
                                View Profile
                            </button>
                        </div>
                    )) : (
                        <div className="text-center py-10 text-slate-500">No users currently online.</div>
                    )}
                </div>
            </div>

            {/* Platform Hotspots */}
            <div className="lg:col-span-1 glass-card p-4 flex flex-col">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <FireIcon className="w-6 h-6 text-orange-400"/>
                    Platform Hotspots
                </h3>
                <div className="flex-grow overflow-y-auto space-y-3 pr-2">
                     {platformHotspots.length > 0 ? platformHotspots.map((spot, index) => (
                        <div key={spot.viewName} className="flex justify-between items-center p-3 bg-slate-800/50 rounded-lg">
                            <span className="text-sm text-slate-300">{index + 1}. {spot.viewName}</span>
                            <span className="font-bold text-lg text-purple-300">{spot.count}</span>
                        </div>
                    )) : (
                         <div className="text-center py-10 text-slate-500">No activity to show.</div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RealtimeMonitor;