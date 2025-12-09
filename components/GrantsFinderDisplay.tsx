import React, { useState } from 'react';
import { GrantsFinderResponse, FundingOption } from '../types';
import GoogleAttribution from './GoogleAttribution';

// Icons
const GovIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h6.375a.375.375 0 01.375.375v1.5a.375.375 0 01-.375.375H9a.375.375 0 01-.375-.375v-1.5A.375.375 0 019 6.75zM9 12.75h6.375a.375.375 0 01.375.375v1.5a.375.375 0 01-.375.375H9a.375.375 0 01-.375-.375v-1.5a.375.375 0 01.375-.375z" /></svg>;
const CSRIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.625a2.25 2.25 0 01-2.36 0l-7.5-4.625A2.25 2.25 0 013 6.993V6.75" /></svg>;
const AngelIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.62a8.983 8.983 0 013.362-3.812A8.252 8.252 0 0115.362 5.214z" /><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5a8.25 8.25 0 1015 0" /></svg>;
const VCIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const CompeteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9a9.75 9.75 0 100-13.5h9a9.75 9.75 0 100 13.5z" /><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" /></svg>;


const typeDetails = {
    'Government Grant': { icon: <GovIcon />, color: 'text-blue-500 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/50' },
    'CSR Grant': { icon: <CSRIcon />, color: 'text-green-500 dark:text-green-400', bgColor: 'bg-green-100 dark:bg-green-900/50' },
    'Angel Funding': { icon: <AngelIcon />, color: 'text-amber-500 dark:text-amber-400', bgColor: 'bg-amber-100 dark:bg-amber-900/50' },
    'VC Funding': { icon: <VCIcon />, color: 'text-purple-500 dark:text-purple-400', bgColor: 'bg-purple-100 dark:bg-purple-900/50' },
    'Competition': { icon: <CompeteIcon />, color: 'text-rose-500 dark:text-rose-400', bgColor: 'bg-rose-100 dark:bg-rose-900/50' },
};

const FundingOptionCard: React.FC<{ option: FundingOption }> = ({ option }) => {
    const details = typeDetails[option.type] || typeDetails['Competition'];
    const hasAutoFilledFields = Object.keys(option.autoFilledFields).length > 0;

    return (
        <div className="rounded-2xl shadow-lg backdrop-blur-lg bg-white/40 border border-slate-200/80 dark:bg-slate-900/50 dark:border-slate-700/70 overflow-hidden flex flex-col">
            <div className="p-6 flex-grow">
                <div className="flex items-start gap-4 mb-4">
                    <div className={`p-3 rounded-full ${details.bgColor} ${details.color}`}>{details.icon}</div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{option.title}</h3>
                        <p className={`text-sm font-semibold ${details.color}`}>{option.type}</p>
                    </div>
                </div>

                <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                    <div><strong className="text-slate-700 dark:text-slate-200">Amount:</strong> {option.amount}</div>
                    <div><strong className="text-slate-700 dark:text-slate-200">Eligibility:</strong> {option.eligibility}</div>
                    <div><strong className="text-slate-700 dark:text-slate-200">Deadline:</strong> <span className={option.applicationDeadline.toLowerCase() === 'rolling basis' ? 'font-bold text-green-600 dark:text-green-400' : ''}>{option.applicationDeadline}</span></div>
                </div>
                
                {hasAutoFilledFields && (
                     <details className="mt-4 text-sm">
                        <summary className="font-semibold cursor-pointer text-slate-500 dark:text-slate-400">View Auto-filled Application Fields</summary>
                        <div className="mt-2 p-3 bg-slate-100/50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                            <ul className="space-y-1">
                                {Object.entries(option.autoFilledFields).map(([key, value]) => (
                                    <li key={key}><strong>{key}:</strong> {value}</li>
                                ))}
                            </ul>
                        </div>
                    </details>
                )}

            </div>
             <div className="p-4 bg-slate-100/50 dark:bg-slate-800/70 border-t border-slate-200 dark:border-slate-700">
                <a href={option.applicationLink} target="_blank" rel="noopener noreferrer" className="block w-full text-center px-4 py-2 font-semibold rounded-lg bg-green-500 text-white hover:bg-green-600 transition-colors">
                    Apply Now
                </a>
            </div>
        </div>
    );
};

const GrantsFinderDisplay: React.FC<{ content: GrantsFinderResponse }> = ({ content }) => {
    return (
        <div className="animate-slide-up">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold">
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-500">Your Funding Opportunities</span>
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl mx-auto">
                    Here are AI-recommended funding options tailored to your startup.
                </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {content.recommendedFundingOptions.map((option, index) => (
                    <FundingOptionCard key={index} option={option} />
                ))}
            </div>

            <div className="mt-12 p-6 rounded-2xl bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <h4 className="font-bold text-lg text-slate-800 dark:text-slate-200">Important Notes</h4>
                <p className="mt-2 text-slate-600 dark:text-slate-300">{content.notes}</p>
                 <GoogleAttribution className="mt-4" />
            </div>
        </div>
    );
};

export default GrantsFinderDisplay;
