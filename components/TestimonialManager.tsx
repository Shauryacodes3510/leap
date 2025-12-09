import React, { useState } from 'react';
import { Testimonial } from '../types';
import TestimonialModal from './TestimonialModal';

interface TestimonialManagerProps {
    testimonials: Testimonial[];
    onSave: (testimonial: Testimonial) => void;
    onDelete: (id: string) => void;
}

const TestimonialManager: React.FC<TestimonialManagerProps> = ({ testimonials, onSave, onDelete }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);

    const handleOpenModal = (testimonial: Testimonial | null = null) => {
        setEditingTestimonial(testimonial);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTestimonial(null);
    };

    const handleSave = (testimonial: Testimonial) => {
        onSave(testimonial);
        handleCloseModal();
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this testimonial?')) {
            onDelete(id);
        }
    };

    return (
        <div className="animate-fade-in">
            {isModalOpen && (
                <TestimonialModal
                    testimonial={editingTestimonial}
                    onClose={handleCloseModal}
                    onSave={handleSave}
                />
            )}
            <div className="flex justify-end mb-4">
                <button onClick={() => handleOpenModal()} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-blue-green text-white hover:opacity-90 transition-opacity shadow-md">
                    + Add New Testimonial
                </button>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-md">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                    <thead className="bg-slate-50 dark:bg-slate-700/50">
                        <tr>
                            <th className="th">Author</th>
                            <th className="th">Quote</th>
                            <th className="th">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                        {testimonials.map(testimonial => (
                            <tr key={testimonial.id}>
                                <td className="td">
                                    <div className="flex items-center gap-3">
                                        {/* FIX: Changed avatarUrl to avatar_url */}
                                        <img src={testimonial.avatar_url} alt={testimonial.name} className="w-10 h-10 rounded-full" />
                                        <div>
                                            <p className="font-semibold">{testimonial.name}</p>
                                            <p className="text-xs text-slate-500">{testimonial.role}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="td italic">"{testimonial.quote.substring(0, 100)}{testimonial.quote.length > 100 ? '...' : ''}"</td>
                                <td className="td space-x-2 text-xs">
                                    <button onClick={() => handleOpenModal(testimonial)} className="font-semibold text-blue-600 hover:underline">Edit</button>
                                    <button onClick={() => handleDelete(testimonial.id)} className="font-semibold text-red-600 hover:underline">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             <style>{`.th { padding: 12px 16px; text-align: left; font-size: 0.75rem; text-transform: uppercase; } .td { padding: 12px 16px; font-size: 0.875rem; vertical-align: middle; }`}</style>
        </div>
    );
};

export default TestimonialManager;