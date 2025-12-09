import React, { useState } from 'react';
import { PitchGeneratorResponse, PitchDeckSlide } from '../types';
import TemplateSelectionModal from './PDFExportModal';
import GoogleAttribution from './GoogleAttribution';

interface PitchDisplayProps {
    content: PitchGeneratorResponse;
}

const Section: React.FC<{ title: string; icon: string; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="p-6 rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70">
        <div className="flex items-center mb-3">
            <span className="text-2xl mr-3">{icon}</span>
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        </div>
        <div className="prose prose-sm dark:prose-invert max-w-none prose-p:text-slate-600 dark:prose-p:text-slate-300">
            {children}
        </div>
    </div>
);

const PitchDisplay: React.FC<PitchDisplayProps> = ({ content }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleGeneratePdf = (options: any, template: any) => {
        console.log("Generating PDF with:", options, template);
        // In a real app, this would trigger a PDF generation service.
        alert('PDF generation initiated! (This is a mock-up)');
        setIsModalOpen(false);
    };

    return (
        <div className="animate-fade-in space-y-8">
             {isModalOpen && (
                <TemplateSelectionModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onConfirm={handleGeneratePdf}
                />
            )}
            <div className="text-center">
                <h2 className="text-3xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-sky-500">Your Pitch Is Ready!</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-1">Here's your complete, investor-ready pitch package.</p>
            </div>
            
            <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-8">
                    <Section title="Name Suggestions" icon="💡">
                        <ul className="space-y-2">
                            {content.nameSuggestions.map((s, i) => (
                                <li key={i}><strong>{s.name}</strong> - {s.rationale}</li>
                            ))}
                        </ul>
                    </Section>
                    <Section title="Elevator Pitch" icon="🎙️">
                        <p>{content.elevatorPitch}</p>
                    </Section>
                     <Section title="60-Second Video Script" icon="🎬">
                        <p className="whitespace-pre-wrap">{content.videoScript}</p>
                    </Section>
                    <Section title="LinkedIn Post" icon="🔗">
                        <p className="whitespace-pre-wrap">{content.linkedInPost}</p>
                    </Section>
                </div>
                <div>
                     <div className="sticky top-24">
                        <Section title="Pitch Deck" icon="📄">
                            <div className="space-y-4">
                                {content.pitchDeck.map((slide: PitchDeckSlide) => (
                                    <details key={slide.title} className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg">
                                        <summary className="font-semibold cursor-pointer">{slide.title}</summary>
                                        <ul className="mt-2 list-disc list-inside text-xs">
                                            {slide.content.map((point, i) => <li key={i}>{point}</li>)}
                                        </ul>
                                    </details>
                                ))}
                            </div>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="w-full mt-4 py-2 font-semibold rounded-lg bg-teal-500 text-white hover:bg-teal-600 transition-colors"
                            >
                                Export as PDF
                            </button>
                        </Section>
                    </div>
                </div>
            </div>

            <GoogleAttribution className="pt-4" />
        </div>
    );
};

export default PitchDisplay;
