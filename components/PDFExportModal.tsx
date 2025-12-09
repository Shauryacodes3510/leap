import React, { useState, useEffect } from 'react';
import { PDFOptions, PitchDeckTemplate } from '../types';

const CloseIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);
const UploadIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
);

interface TemplateSelectionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (options: PDFOptions, template: PitchDeckTemplate) => void;
}

const templates: { id: PitchDeckTemplate; name: string; description: string; colors: { bg: string; accent: string; text: string; font: string } }[] = [
    { id: 'modern', name: 'Modern Minimalist', description: 'Sleek, sharp, and professional.', colors: { bg: 'bg-white', accent: 'bg-sky-500', text: 'text-slate-800', font: 'font-sans' } },
    { id: 'classic', name: 'Classic Boardroom', description: 'Corporate, text-friendly, and authoritative.', colors: { bg: 'bg-gray-100', accent: 'bg-blue-800', text: 'text-gray-900', font: 'font-serif' } },
    { id: 'trendy', name: 'TrendHacker', description: 'Bold, experimental, and vibrant.', colors: { bg: 'bg-slate-900', accent: 'bg-fuchsia-500', text: 'text-white', font: 'font-sans' } },
];

const TemplatePreviewCard: React.FC<{
    template: typeof templates[0];
    isSelected: boolean;
    onSelect: () => void;
}> = ({ template, isSelected, onSelect }) => (
    <button onClick={onSelect} className={`text-left p-3 rounded-xl border-2 transition-all ${isSelected ? 'border-purple-500 scale-105 shadow-lg' : 'border-slate-300 dark:border-slate-700 hover:border-purple-400'}`}>
        <div className={`w-full h-24 rounded-md flex flex-col justify-center items-center p-2 ${template.colors.bg} ${template.colors.font}`}>
            <div className={`w-1/2 h-4 rounded-sm ${template.colors.accent}`}></div>
            <div className={`w-3/4 h-2 rounded-sm ${template.colors.text} bg-opacity-50 mt-2`}></div>
            <div className={`w-2/3 h-2 rounded-sm ${template.colors.text} bg-opacity-50 mt-1`}></div>
        </div>
        <h4 className="font-bold mt-2 text-slate-800 dark:text-slate-100">{template.name}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">{template.description}</p>
    </button>
);


const TemplateSelectionModal: React.FC<TemplateSelectionModalProps> = ({ isOpen, onClose, onConfirm }) => {
    const [selectedTemplate, setSelectedTemplate] = useState<PitchDeckTemplate>('modern');
    const [logo, setLogo] = useState<string | null>(null);
    const [logoName, setLogoName] = useState<string>('');
    const [accentColor, setAccentColor] = useState('#38bdf8');
    const [companyName, setCompanyName] = useState('');
    const [tagline, setTagline] = useState('');

    useEffect(() => {
        if (selectedTemplate === 'classic') setAccentColor('#1e3a8a');
        else if (selectedTemplate === 'trendy') setAccentColor('#a21caf');
        else setAccentColor('#38bdf8');
    }, [selectedTemplate]);
    
    const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogo(reader.result as string);
                setLogoName(file.name);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleConfirm = () => {
        if (companyName.trim()) {
            onConfirm({ logo, accentColor, companyName, tagline }, selectedTemplate);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-900/80 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="w-full max-w-2xl futuristic-card animate-zoom-in">
                <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-glass-border">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Choose a Deck Template</h3>
                    <button onClick={onClose} className="p-2 rounded-full text-slate-500 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <CloseIcon className="h-6 w-6" />
                    </button>
                </div>
                <div className="p-6 space-y-6">
                    {/* Template Previews */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select a visual style</label>
                        <div className="grid grid-cols-3 gap-4">
                            {templates.map(t => (
                                <TemplatePreviewCard key={t.id} template={t} isSelected={selectedTemplate === t.id} onSelect={() => setSelectedTemplate(t.id)} />
                            ))}
                        </div>
                    </div>

                    {/* Customization Form */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Company Name <span className="text-red-500">*</span></label>
                        <input type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Your Startup Name" className="w-full px-3 py-2 futuristic-input rounded-md" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tagline (Optional)</label>
                        <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="e.g., The future of student collaboration" className="w-full px-3 py-2 futuristic-input rounded-md" />
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex-grow">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Brand Accent Color</label>
                             <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="w-full h-10 p-1 futuristic-input cursor-pointer rounded-md" />
                        </div>
                        <div className="flex-grow">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Upload Logo (Optional)</label>
                            <label htmlFor="logo-upload" className="w-full h-10 flex items-center justify-center gap-2 px-3 py-2 futuristic-input rounded-md cursor-pointer hover:border-sky-500">
                                <UploadIcon />
                                <span className="text-sm truncate">{logoName || 'Choose file'}</span>
                            </label>
                            <input id="logo-upload" type="file" accept="image/*" className="sr-only" onChange={handleLogoUpload} />
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-slate-100 dark:bg-slate-800/50 border-t border-slate-200 dark:border-glass-border flex justify-end">
                    <button onClick={handleConfirm} disabled={!companyName.trim()} className="px-6 py-2.5 text-base font-semibold rounded-lg text-white bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 transition-all duration-300 shadow-lg shadow-sky-500/20 hover:shadow-sky-400/40 dark:hover:shadow-glow-blue futuristic-button">
                        Generate PDF
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TemplateSelectionModal;