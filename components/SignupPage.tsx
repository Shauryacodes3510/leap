
import React, { useState, useRef, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BackIcon } from './Icons';
import { supabase } from '../supabaseClient';
import { ImageCropperModal } from './ImageCropper';

interface SignupPageProps {
    onSwitchToLogin: () => void;
}

const UserInfoStep: React.FC<{
    formData: any;
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onNext: (e: React.FormEvent) => void;
    onSwitchToLogin: () => void;
    profileImagePreview: string | null;
    onProfileImageChange: (file: File) => void;
}> = ({ formData, handleChange, onNext, onSwitchToLogin, profileImagePreview, onProfileImageChange }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showCropper, setShowCropper] = useState(false);
    const [tempImageSrc, setTempImageSrc] = useState<string | null>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = () => {
                setTempImageSrc(reader.result as string);
                setShowCropper(true);
                // Clear input so same file can be selected again if cancelled
                e.target.value = ''; 
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCropComplete = (croppedBlob: Blob) => {
        const file = new File([croppedBlob], "profile.jpg", { type: "image/jpeg" });
        onProfileImageChange(file);
        setShowCropper(false);
        setTempImageSrc(null);
    };

    const handleCropCancel = () => {
        setShowCropper(false);
        setTempImageSrc(null);
    };

    return (
        <>
            {showCropper && tempImageSrc && (
                <ImageCropperModal 
                    imageSrc={tempImageSrc} 
                    onCancel={handleCropCancel} 
                    onCropComplete={handleCropComplete} 
                />
            )}
            <form onSubmit={onNext} className="space-y-4 animate-fadeIn">
                <div className="flex justify-center mb-6">
                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center border-4 border-slate-300 dark:border-slate-700 overflow-hidden ${!profileImagePreview ? 'bg-slate-200 dark:bg-slate-800' : ''} transition-colors`}>
                            {profileImagePreview ? (
                                <img src={profileImagePreview} alt="Profile Preview" className="w-full h-full object-cover" />
                            ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            )}
                        </div>
                        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-xs font-bold bg-black/20 px-2 py-1 rounded-full backdrop-blur-sm">Upload</span>
                        </div>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileSelect} 
                            accept="image/png, image/jpeg, image/gif" 
                            className="hidden" 
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="full_name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                    <input id="full_name" type="text" value={formData.full_name} onChange={handleChange} required className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" placeholder="John Doe" />
                </div>
                <div>
                    <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Username</label>
                    <input id="username" type="text" value={formData.username} onChange={handleChange} required className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" placeholder="johndoe" />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email Address</label>
                    <input id="email" type="email" value={formData.email} onChange={handleChange} required className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" placeholder="john@example.com" />
                </div>
                <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                    <input id="password" type="password" value={formData.password} onChange={handleChange} required className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" placeholder="••••••••" />
                </div>

                <button type="submit" className="w-full flex justify-center py-3 px-4 rounded-md shadow-sm text-sm font-medium text-white futuristic-button mt-6">
                    Next: Academic Info &rarr;
                </button>
                
                <p className="text-center text-sm text-slate-500 dark:text-slate-400 pt-2">
                    Already have an account?{' '}
                    <button type="button" onClick={onSwitchToLogin} className="font-medium text-teal-600 dark:text-teal-400 hover:text-teal-500 dark:hover:text-teal-300">
                        Log in
                    </button>
                </p>
            </form>
        </>
    );
};

const AcademicInfoStep: React.FC<{
    formData: any;
    handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
    onSubmit: (e: React.FormEvent) => void;
    isLoading: boolean;
}> = ({ formData, handleChange, onSubmit, isLoading }) => (
    <form onSubmit={onSubmit} className="space-y-4 animate-fadeIn">
        <div className="space-y-4">
            <div>
                <label htmlFor="institution" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Institution</label>
                <input id="institution" type="text" value={formData.institution} onChange={handleChange} className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" placeholder="e.g. IIT Bombay" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="degree" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Degree</label>
                    <input id="degree" type="text" value={formData.degree} onChange={handleChange} className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" placeholder="B.Tech" />
                </div>
                <div>
                    <label htmlFor="graduation_year" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Graduation Year</label>
                    <input id="graduation_year" type="text" value={formData.graduation_year} onChange={handleChange} className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" placeholder="2025" />
                </div>
            </div>
            
            <div>
                <label htmlFor="education_level" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Education Level</label>
                <select id="education_level" value={formData.education_level} onChange={handleChange} required className="w-full mt-1 px-3 py-2 futuristic-input rounded-md h-[42px]">
                    <option>Undergraduate</option>
                    <option>Postgraduate</option>
                    <option>High School</option>
                    <option>PhD</option>
                    <option>Other</option>
                </select>
            </div>
            
            <div>
                <label htmlFor="skills" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Skills (comma-separated)</label>
                <input id="skills" type="text" value={formData.skills} onChange={handleChange} placeholder="e.g., React, Python, UI/UX" className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" />
            </div>
            <div>
                <label htmlFor="interests" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Interests (comma-separated)</label>
                <input id="interests" type="text" value={formData.interests} onChange={handleChange} placeholder="e.g., EdTech, AI, Startups" className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" />
            </div>
            <div>
                <label htmlFor="location" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Location</label>
                <input id="location" type="text" value={formData.location} onChange={handleChange} placeholder="e.g., Mumbai, India" className="w-full mt-1 px-3 py-2 futuristic-input rounded-md" />
            </div>
        </div>

        <button type="submit" disabled={isLoading} className="w-full flex justify-center py-3 px-4 rounded-md shadow-sm text-sm font-medium text-white futuristic-button disabled:bg-slate-600 mt-6">
            {isLoading ? 'Creating Account...' : 'Complete Sign Up'}
        </button>
    </form>
);

const SignupPage: React.FC<SignupPageProps> = ({ onSwitchToLogin }) => {
    const { signup, updateCurrentUser } = useAuth();
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        email: '',
        username: '',
        full_name: '',
        password: '',
        institution: '',
        degree: '',
        education_level: 'Undergraduate',
        graduation_year: '',
        skills: '',
        interests: '',
        location: '',
    });
    const [profileImage, setProfileImage] = useState<File | null>(null);
    const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSetProfileImage = (file: File) => {
        if (file.size > 2 * 1024 * 1024) {
            setError("Image size should be less than 2MB");
            return;
        }
        setProfileImage(file);
        setProfileImagePreview(URL.createObjectURL(file));
        setError('');
    };

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.full_name || !formData.username || !formData.email || !formData.password) {
            setError("Please fill in all required fields.");
            return;
        }
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }
        setError('');
        setStep(2);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const { password, email, ...profileData } = formData;
        
        const completeProfileData = {
            ...profileData,
            role: 'Student Founder' as const,
            is_admin: false,
            bio: `Aspiring builder${formData.institution ? ` from ${formData.institution}` : ''}. Excited to join the LEAP community!`,
            // Default placeholder if no image uploaded
            profile_picture_url: `https://api.dicebear.com/8.x/adventurer/svg?seed=${encodeURIComponent(formData.username || formData.full_name)}`
        };

        // Use the returned user object directly to avoid race conditions with context state
        const { user, error } = await signup({
            email: email,
            password: password,
            options: {
                data: completeProfileData
            }
        });
        
        if (error) {
            setError(error.message || "An unknown error occurred during signup.");
            setIsLoading(false);
        } else if (user) {
            // Signup successful, handle profile image upload immediately if exists
            if (profileImage) {
                try {
                    const fileExt = profileImage.name.split('.').pop();
                    const filePath = `${user.id}-${Date.now()}.${fileExt}`;
                    
                    const { error: uploadError } = await supabase.storage
                        .from('avatar')
                        .upload(filePath, profileImage);
                    
                    if (!uploadError) {
                        const { data } = supabase.storage.from('avatar').getPublicUrl(filePath);
                        if (data.publicUrl) {
                            // Update directly via Supabase using the USER ID from the signup response
                            // This bypasses the potentially stale AuthContext currentUser
                            await supabase.from('profiles')
                                .update({ profile_picture_url: data.publicUrl })
                                .eq('id', user.id);
                            
                            // Optimistically try updating context, but DB is source of truth
                            try { await updateCurrentUser({ profile_picture_url: data.publicUrl }); } catch (e) {}
                        }
                    } else {
                        console.error("Profile image upload failed:", uploadError);
                        // Non-critical error, user is still created
                    }
                } catch (err) {
                    console.error("Error handling profile image upload:", err);
                }
            }
            // All done (Context will handle redirect/state update)
        } else {
             setIsLoading(false);
             setError("Signup failed unexpectedly. Please try again.");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 animate-fade-in">
            <div className="w-full max-w-lg p-8 space-y-6 futuristic-card relative">
                {step === 2 && (
                    <button 
                        onClick={() => setStep(1)} 
                        className="absolute top-6 left-6 p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                        aria-label="Back"
                    >
                        <BackIcon className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                    </button>
                )}

                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">Create Account</h1>
                    <div className="flex justify-center gap-2 mt-4 mb-2">
                        <div className={`h-1.5 w-12 rounded-full transition-colors ${step >= 1 ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'}`}></div>
                        <div className={`h-1.5 w-12 rounded-full transition-colors ${step >= 2 ? 'bg-purple-600' : 'bg-slate-300 dark:bg-slate-700'}`}></div>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                        {step === 1 ? "Let's get your login details set up." : "Tell us a bit about your academic background."}
                    </p>
                </div>

                {error && <p className="text-red-500 text-center bg-red-100 dark:bg-red-900/50 p-3 rounded-lg text-sm">{error}</p>}

                {step === 1 ? (
                    <UserInfoStep 
                        formData={formData} 
                        handleChange={handleChange} 
                        onNext={handleNext} 
                        onSwitchToLogin={onSwitchToLogin}
                        profileImagePreview={profileImagePreview}
                        onProfileImageChange={handleSetProfileImage}
                    />
                ) : (
                    <AcademicInfoStep 
                        formData={formData} 
                        handleChange={handleChange} 
                        onSubmit={handleSubmit} 
                        isLoading={isLoading} 
                    />
                )}
            </div>
        </div>
    );
};

export default SignupPage;
