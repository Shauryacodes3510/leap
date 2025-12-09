import React, { useState, useEffect, useCallback } from 'react';

export interface TutorialStep {
  target: string;
  title: string;
  content: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
}

interface TutorialProps {
  run: boolean;
  steps: TutorialStep[];
  onComplete: () => void;
}

const THROTTLE_MS = 100;

const waitForElement = (selector: string, timeout = 4000): Promise<HTMLElement> => {
    return new Promise((resolve, reject) => {
        const startTime = Date.now();
        const interval = setInterval(() => {
            const element = document.querySelector<HTMLElement>(selector);
            if (element) {
                const rect = element.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    clearInterval(interval);
                    resolve(element);
                }
            }
            if (Date.now() - startTime > timeout) {
                clearInterval(interval);
                reject(new Error(`Element not found or not visible after ${timeout}ms: ${selector}`));
            }
        }, 100);
    });
};


const Tutorial: React.FC<TutorialProps> = ({ run, steps, onComplete }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [spotlight, setSpotlight] = useState({
      hole: { x: window.innerWidth / 2, y: window.innerHeight / 2, width: 0, height: 0, rx: 8, ry: 8 },
      stroke: { x: window.innerWidth / 2, y: window.innerHeight / 2, width: 0, height: 0, rx: 14, ry: 14 },
      tooltip: {} as React.CSSProperties,
      arrow: {} as React.CSSProperties,
  });

  const currentStep = steps[stepIndex];

  const handleEnd = useCallback(() => {
    setIsVisible(false);
    setTimeout(onComplete, 300); // Allow fade out
  }, [onComplete]);
  
  const goToStep = useCallback((index: number) => {
    setIsVisible(false);
    setTimeout(() => {
      if (index >= 0 && index < steps.length) {
        setStepIndex(index);
      } else {
        handleEnd();
      }
    }, 300); // Wait for fade out before changing step
  }, [steps.length, handleEnd]);

  const nextStep = useCallback(() => goToStep(stepIndex + 1), [stepIndex, goToStep]);
  const prevStep = useCallback(() => goToStep(stepIndex - 1), [stepIndex, goToStep]);
  
  const updateSpotlight = useCallback(async () => {
    if (!currentStep) return;

    try {
        const targetElement = await waitForElement(currentStep.target);
        
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        
        // Wait a moment for scroll to finish before getting rect
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const rect = targetElement.getBoundingClientRect();
        const computedStyle = window.getComputedStyle(targetElement);
        const targetBorderRadius = Math.min(parseInt(computedStyle.borderRadius, 10) || 8, rect.width / 2, rect.height / 2);

        // --- Viewport & Constants ---
        const vpWidth = window.innerWidth;
        const vpHeight = window.innerHeight;
        const isSmallScreen = vpWidth < 768;

        const spotlightPadding = 10;
        const spotlightMargin = isSmallScreen ? 16 : 24;
        let tooltipWidth = isSmallScreen ? Math.min(vpWidth * 0.9, 300) : 320;
        const tooltipHeight = 250; // Estimated height, slightly larger to be safe
        const tooltipOffset = 15;

        // --- Spotlight Sizing & Clamping ---
        let holeRect = {
            x: rect.left - spotlightPadding,
            y: rect.top - spotlightPadding,
            width: rect.width + spotlightPadding * 2,
            height: rect.height + spotlightPadding * 2,
        };
        
        // Handle oversized elements: focus on the center part within viewport
        if (holeRect.width > vpWidth - spotlightMargin * 2) {
            holeRect.x = spotlightMargin;
            holeRect.width = vpWidth - spotlightMargin * 2;
        }

        holeRect.x = Math.max(spotlightMargin, holeRect.x);
        holeRect.y = Math.max(spotlightMargin, holeRect.y);
        if (holeRect.x + holeRect.width > vpWidth - spotlightMargin) {
            holeRect.width = vpWidth - spotlightMargin - holeRect.x;
        }
        if (holeRect.y + holeRect.height > vpHeight - spotlightMargin) {
            holeRect.height = vpHeight - spotlightMargin - holeRect.y;
        }
        
        const holeRx = Math.min(targetBorderRadius > 0 ? targetBorderRadius + spotlightPadding : 12, holeRect.width / 2, holeRect.height / 2);
        const finalHoleRect = { ...holeRect, rx: holeRx, ry: holeRx };

        const strokePadding = 4;
        const strokeRect = {
            x: finalHoleRect.x - strokePadding,
            y: finalHoleRect.y - strokePadding,
            width: finalHoleRect.width + strokePadding * 2,
            height: finalHoleRect.height + strokePadding * 2,
            rx: finalHoleRect.rx + strokePadding,
            ry: finalHoleRect.ry + strokePadding,
        };

        // --- Tooltip Smart Positioning ---
        const space = {
            top: rect.top - tooltipOffset,
            bottom: vpHeight - rect.bottom - tooltipOffset,
            left: rect.left - tooltipOffset,
            right: vpWidth - rect.right - tooltipOffset,
        };
        
        let placement: TutorialStep['placement'];
        const desktopPlacementOrder: TutorialStep['placement'][] = ['bottom', 'top', 'right', 'left'];
        const mobilePlacementOrder: TutorialStep['placement'][] = ['bottom', 'top'];

        const checkPlacement = (p: TutorialStep['placement']) => {
            switch(p) {
                case 'top': return space.top > tooltipHeight;
                case 'bottom': return space.bottom > tooltipHeight;
                case 'left': return space.left > tooltipWidth;
                case 'right': return space.right > tooltipWidth;
                default: return false;
            }
        };

        if (isSmallScreen) {
            placement = mobilePlacementOrder.find(p => checkPlacement(p)) || 'center';
        } else {
            placement = currentStep.placement || 'bottom';
            if (!checkPlacement(placement)) {
                placement = desktopPlacementOrder.find(p => checkPlacement(p)) || 'center';
            }
        }
        
        let tooltipStyle: React.CSSProperties = { transition: 'all 0.3s ease-in-out', width: `${tooltipWidth}px` };
        let arrowStyle: React.CSSProperties = {};
        const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };

        switch (placement) {
            case 'top':
                tooltipStyle.top = rect.top - tooltipOffset;
                tooltipStyle.left = isSmallScreen ? '50%' : center.x;
                tooltipStyle.transform = isSmallScreen ? 'translate(-50%, -100%)' : 'translate(-50%, -100%)';
                arrowStyle = { top: '100%', left: '50%', transform: 'translateX(-50%)', borderTopColor: '#1e293b' };
                break;
            case 'bottom':
                tooltipStyle.top = rect.bottom + tooltipOffset;
                tooltipStyle.left = isSmallScreen ? '50%' : center.x;
                tooltipStyle.transform = isSmallScreen ? 'translateX(-50%, 0)' : 'translate(-50%, 0)';
                arrowStyle = { bottom: '100%', left: '50%', transform: 'translateX(-50%)', borderBottomColor: '#1e293b' };
                break;
            case 'left': // Desktop only
                tooltipStyle.top = center.y;
                tooltipStyle.left = rect.left - tooltipOffset;
                tooltipStyle.transform = 'translate(-100%, -50%)';
                arrowStyle = { left: '100%', top: '50%', transform: 'translateY(-50%)', borderLeftColor: '#1e293b' };
                break;
            case 'right': // Desktop only
                tooltipStyle.top = center.y;
                tooltipStyle.left = rect.right + tooltipOffset;
                tooltipStyle.transform = 'translate(0, -50%)';
                arrowStyle = { right: '100%', top: '50%', transform: 'translateY(-50%)', borderRightColor: '#1e293b' };
                break;
            case 'center':
                tooltipStyle.top = '50%';
                tooltipStyle.left = '50%';
                tooltipStyle.transform = 'translate(-50%, -50%)';
                arrowStyle.display = 'none';
                break;
        }
        
        // Clamp horizontal position on desktop to prevent overflow
        if (!isSmallScreen && typeof tooltipStyle.left === 'number' && (placement === 'top' || placement === 'bottom')) {
            const tooltipMargin = 8;
            const calculatedLeft = center.x - (tooltipWidth / 2);
            const finalLeft = Math.max(tooltipMargin, Math.min(calculatedLeft, vpWidth - tooltipWidth - tooltipMargin));
            
            const centerOffset = center.x - finalLeft;
            const arrowLeftPercent = (centerOffset / tooltipWidth) * 100;
            arrowStyle.left = `${Math.max(5, Math.min(95, arrowLeftPercent))}%`;
            tooltipStyle.left = finalLeft;
            tooltipStyle.transform = placement === 'top' ? 'translateY(-100%)' : '';
        }

        setSpotlight({ hole: finalHoleRect, stroke: strokeRect, tooltip: tooltipStyle, arrow: arrowStyle });
        setIsVisible(true);

    } catch (error) {
        console.warn(error);
        goToStep(stepIndex + 1);
    }
  }, [currentStep, stepIndex, goToStep]);

  useEffect(() => {
    if (run && currentStep) {
        document.body.style.overflow = 'hidden';
        updateSpotlight();
    } else {
        document.body.style.overflow = '';
        setIsVisible(false);
    }
  }, [run, stepIndex, currentStep, updateSpotlight]);
  
  useEffect(() => {
      if (!run) return;

      let throttleTimeout: ReturnType<typeof setTimeout> | null = null;
      const throttledUpdate = () => {
          if (throttleTimeout) clearTimeout(throttleTimeout);
          throttleTimeout = setTimeout(updateSpotlight, THROTTLE_MS);
      };
      
      window.addEventListener('resize', throttledUpdate);
      window.addEventListener('scroll', throttledUpdate, { passive: true });

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') handleEnd();
        if (e.key === 'ArrowRight') nextStep();
        if (e.key === 'ArrowLeft') prevStep();
      };
      window.addEventListener('keydown', handleKeyDown);
      
      return () => {
        window.removeEventListener('resize', throttledUpdate);
        window.removeEventListener('scroll', throttledUpdate);
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
  }, [run, updateSpotlight, handleEnd, nextStep, prevStep]);

  if (!run && !isVisible) return null;

  const baseTransform = spotlight.tooltip.transform || '';
  const animationTransform = isVisible
      ? 'translateY(0) scale(1)'
      : 'translateY(15px) scale(0.95)';
  const finalTransform = `${baseTransform} ${animationTransform}`;


  return (
    <div 
        className="fixed inset-0 z-[1000] transition-opacity duration-300"
        style={{ opacity: isVisible ? 1 : 0, pointerEvents: 'none' }}
    >
      <svg width="100%" height="100%" className="absolute inset-0 pointer-events-none">
        <defs>
          <mask id="leap-spotlight-mask">
            <rect width="100%" height="100%" fill="white"></rect>
            <rect fill="black" {...spotlight.hole} style={{ transition: 'all 0.4s ease-in-out' }}></rect>
          </mask>
           <filter id="spotlight-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
              </feMerge>
          </filter>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.7)"
          mask="url(#leap-spotlight-mask)"
          style={{ backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
        />
        <rect
          fill="none"
          stroke="rgba(167, 139, 250, 0.9)"
          strokeWidth="2"
          filter="url(#spotlight-glow)"
          className="animate-pulse-glow-svg"
          {...spotlight.stroke}
          style={{ transition: 'all 0.4s ease-in-out' }}
        />
      </svg>
      
      {/* Tooltip */}
      <div
        className="tutorial-tooltip-container absolute bg-slate-800 text-slate-100 rounded-xl shadow-2xl border border-slate-600"
        style={{...spotlight.tooltip, transform: finalTransform, opacity: isVisible ? 1 : 0, transition: 'transform 0.3s ease-out, opacity 0.3s ease-out, top 0.3s ease-in-out, left 0.3s ease-in-out', pointerEvents: 'auto' }}
        role="dialog"
        aria-labelledby="tutorial-title"
        aria-describedby="tutorial-content"
      >
        <div 
            className="absolute border-solid" 
            style={{ borderWidth: '8px', borderColor: 'transparent', ...spotlight.arrow, transition: 'all 0.3s ease-in-out' }}
        />
        <div className="p-5 pt-3 sm:pt-5">
            <h4 id="tutorial-title" className="font-extrabold text-lg tracking-tight text-purple-300">{currentStep?.title}</h4>
            <div id="tutorial-content" className="text-sm mt-2 opacity-90 max-h-40 overflow-y-auto pr-2">
                {currentStep?.content}
            </div>
        </div>
        <div className="tutorial-nav-container flex justify-between items-center mt-1 p-3 bg-slate-900/50 rounded-b-xl border-t border-slate-700">
            <span className="text-xs font-bold text-slate-400">{stepIndex + 1} / {steps.length}</span>
            <div className="tutorial-nav-buttons flex gap-2 flex-wrap justify-end">
                <button onClick={handleEnd} className="btn-tut">Skip</button>
                {stepIndex > 0 && <button onClick={prevStep} className="btn-tut">Prev</button>}
                <button onClick={nextStep} className="btn-tut-primary">
                    {stepIndex === steps.length - 1 ? 'Finish' : 'Next'}
                </button>
            </div>
        </div>
      </div>
      <style>{`
          @keyframes pulse-glow-svg {
            0%, 100% { stroke-opacity: 0.6; }
            50% { stroke-opacity: 1; }
          }
          .animate-pulse-glow-svg { animation: pulse-glow-svg 2.5s infinite ease-in-out; }
          .btn-tut { padding: 4px 12px; font-size: 13px; font-weight: 600; border-radius: 99px; background: rgba(255,255,255,0.1); color: #cbd5e1; transition: background 0.2s; }
          .btn-tut:hover { background: rgba(255,255,255,0.2); }
          .btn-tut-primary { padding: 4px 12px; font-size: 13px; font-weight: 600; border-radius: 99px; background: #d8b4fe; color: #1e293b; transition: all 0.2s; }
          .btn-tut-primary:hover { background: #fff; transform: scale(1.05); }

          /* Mobile Styles */
          @media (max-width: 767px) {
            .tutorial-tooltip-container {
                box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
            }
            .tutorial-tooltip-container #tutorial-title {
                font-size: 1rem; /* 16px */
            }
             .tutorial-tooltip-container #tutorial-content {
                font-size: 0.875rem; /* 14px */
             }
             .tutorial-nav-container {
                padding: 12px;
             }
             .tutorial-nav-buttons {
                flex-direction: column;
                align-items: stretch;
                width: 100%;
                gap: 8px;
             }
             .tutorial-nav-container span {
                 display: none; /* Hide step count on mobile to save space */
             }
             .btn-tut, .btn-tut-primary {
                width: 100%;
                height: 38px;
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
             }
          }
      `}</style>
    </div>
  );
};

export default Tutorial;