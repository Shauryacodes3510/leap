import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Requirement, View, User } from '../types';
import { useData } from '../contexts/DataProvider';

interface StudentRequirementsProps {
  requirements: Requirement[];
  onExpressInterest: (requirementId: string) => void;
  onNavigate: (view: View) => void;
  onPostRequirement: () => void;
  onAcceptRequirement: (authorId: string) => void;
}

const StudentRequirements: React.FC<StudentRequirementsProps> = ({ requirements, onExpressInterest, onNavigate, onPostRequirement, onAcceptRequirement }) => {
  const { users } = useData();
  const [cards, setCards] = useState(requirements.slice(0, 7));
  const [dragInfo, setDragInfo] = useState({ x: 0, y: 0, rotation: 0, opacity: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isSwipingOut, setIsSwipingOut] = useState<'left' | 'right' | null>(null);
  
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartPos = useRef({ x: 0, y: 0 });

  const [isOnboardingActive, setIsOnboardingActive] = useState(false);
  const [demoFinished, setDemoFinished] = useState(false);

  useEffect(() => {
    setCards(requirements.slice(0, 7));
  }, [requirements]);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
        (entries) => {
            const entry = entries[0];
            if (entry.isIntersecting) {
                const hasSeen = localStorage.getItem('hasSeenSwipeOnboarding');
                if (!hasSeen) {
                    setIsOnboardingActive(true);
                    localStorage.setItem('hasSeenSwipeOnboarding', 'true');
                }
                observer.disconnect();
            }
        },
        { threshold: 0.5 }
    );

    const currentRef = containerRef.current;
    if (currentRef) {
        observer.observe(currentRef);
    }

    return () => {
        if (currentRef) {
            observer.unobserve(currentRef);
        }
    };
  }, []);

  const handleSwipe = (direction: 'left' | 'right') => {
    if (cards.length === 0) return;
    const swipedCard = cards[cards.length - 1];
    if (direction === 'right') {
        onExpressInterest(swipedCard.id);
        onAcceptRequirement(swipedCard.author_id);
    }
    setCards(prev => prev.slice(0, -1));
    setDragInfo({ x: 0, y: 0, rotation: 0, opacity: 0 });
  };
  
  const handleTransitionEnd = () => {
    if (isSwipingOut) {
        handleSwipe(isSwipingOut);
        setIsSwipingOut(null);
    }
  };

  const triggerSwipe = (direction: 'left' | 'right') => {
      setIsSwipingOut(direction);
      const x = direction === 'right' ? 500 : -500;
      setDragInfo({ x, y: 50, rotation: direction === 'right' ? 30 : -30, opacity: 1 });
  };
  
  const handleButtonClick = (direction: 'left' | 'right') => {
    if (cards.length > 0 && !isDragging && !isOnboardingActive && !isSwipingOut) {
        triggerSwipe(direction);
    }
  };

  const handleOnboardingAnimationEnd = () => {
    setIsOnboardingActive(false);
    setDemoFinished(true);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOnboardingActive || isSwipingOut || isDragging) return;
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartPos.current.x;
    const dy = e.clientY - dragStartPos.current.y;
    setDragInfo({
        x: dx,
        y: dy,
        rotation: dx / 20,
        opacity: Math.min(Math.abs(dx) / 100, 1),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      setIsDragging(false);
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (error) {}

      const SWIPE_THRESHOLD = 100;
      if (dragInfo.x > SWIPE_THRESHOLD) {
          triggerSwipe('right');
      } else if (dragInfo.x < -SWIPE_THRESHOLD) {
          triggerSwipe('left');
      } else {
          setDragInfo({ x: 0, y: 0, rotation: 0, opacity: 0 });
      }
  };
  
  return (
    <div ref={containerRef} className={`my-16 relative overflow-hidden rounded-3xl transition-opacity duration-500 ${!containerRef.current ? 'opacity-0' : 'opacity-100'}`}>
      <div className="text-center mb-8 pt-8 px-4">
        <h2 className="text-3xl font-bold">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">
            Find Your Next Collaborator
          </span>
        </h2>
        <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">Swipe to connect with other student builders.</p>
      </div>
      
      <div className={`relative h-[450px] w-full max-w-sm mx-auto flex items-center justify-center ${isOnboardingActive ? 'pointer-events-none' : ''}`}>
        <div className={`absolute inset-0 bg-gradient-to-r from-red-500/20 via-transparent to-green-500/20 backdrop-blur-sm rounded-2xl opacity-0 transition-opacity duration-300 ${isOnboardingActive ? 'animate-onboarding-bg-anim' : ''}`}></div>
        
        {cards.length > 0 ? cards.map((req, index) => {
          const isTopCard = index === cards.length - 1;
          const author = users.find(u => u.id === req.author_id);

          const cardStyle: React.CSSProperties = {
            transform: `
              translateX(${isTopCard ? dragInfo.x : 0}px) 
              translateY(${isTopCard ? dragInfo.y : 0}px) 
              rotate(${isTopCard ? dragInfo.rotation : (cards.length - 1 - index) * -2}deg) 
              scale(${1 - (cards.length - 1 - index) * 0.05})
            `,
            zIndex: index,
            transition: isDragging ? 'none' : 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
            touchAction: 'none',
          };

          return (
            <div
              key={req.id}
              ref={el => { cardRefs.current[index] = el; }}
              onPointerDown={isTopCard ? handlePointerDown : undefined}
              onPointerMove={isTopCard ? handlePointerMove : undefined}
              onPointerUp={isTopCard ? handlePointerUp : undefined}
              onPointerCancel={isTopCard ? handlePointerUp : undefined}
              onTransitionEnd={isTopCard ? handleTransitionEnd : undefined}
              onAnimationEnd={isTopCard && isOnboardingActive ? handleOnboardingAnimationEnd : undefined}
              className={`absolute w-full h-full p-6 rounded-2xl shadow-xl shadow-purple-500/20 bg-gradient-to-br from-[#7F00FF]/80 to-[#00D4FF]/80 backdrop-blur-lg border border-white/20 text-white overflow-hidden ${isTopCard && !isOnboardingActive ? 'cursor-grab active:cursor-grabbing' : ''}
                ${isTopCard && isOnboardingActive ? 'animate-[onboarding-swipe-demo_5s_ease-in-out_forwards]' : ''}
              `}
              style={cardStyle}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
              {isTopCard && (
                <>
                  <div 
                    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl font-extrabold text-white rotate-12 transition-opacity duration-100 pointer-events-none z-20 ${isOnboardingActive ? 'animate-[onboarding-reject-overlay_5s_ease-in-out_forwards]' : ''}`} 
                    style={{ opacity: !isOnboardingActive && dragInfo.x < -20 ? dragInfo.opacity : 0, textShadow: '0 4px 15px rgba(255, 50, 50, 0.5)' }}
                  >REJECT</div>
                  <div 
                    className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl font-extrabold text-white -rotate-12 transition-opacity duration-100 pointer-events-none z-20 ${isOnboardingActive ? 'animate-[onboarding-accept-overlay_5s_ease-in-out_forwards]' : ''}`}
                    style={{ opacity: !isOnboardingActive && dragInfo.x > 20 ? dragInfo.opacity : 0, textShadow: '0 4px 15px rgba(0, 255, 150, 0.5)' }}
                  >ACCEPT</div>
                </>
              )}
              
              <div className="relative z-10 h-full flex flex-col">
                  <h3 className="font-bold text-2xl" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>{req.title}</h3>
                  <p className="text-sm mt-2 flex-grow" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.4)' }}>{req.description}</p>
                  <div className="flex flex-wrap gap-2 my-4">{req.tags.map(tag => (<span key={tag} className="px-2.5 py-1 text-xs font-semibold rounded-full bg-black/30 backdrop-blur-sm">{tag}</span>))}</div>
                  {author && (
                      <div className="flex items-center gap-3 mt-auto pt-4 border-t border-white/30" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
                          <img src={author.profile_picture_url} alt={author.full_name} className="w-10 h-10 rounded-full border-2 border-white/50" />
                          <div><p className="font-semibold text-sm">{author.full_name}</p><p className="text-xs opacity-80">{author.institution}</p></div>
                      </div>
                  )}
              </div>
            </div>
          );
        }) : (
            <div className="text-center p-8 bg-slate-100 dark:bg-slate-800/50 rounded-xl">
                <p className="font-semibold">That's all for now!</p>
                <p className="text-sm text-slate-500">Check back later or post your own requirement.</p>
            </div>
        )}
      </div>
      
      {isOnboardingActive && (
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 w-full max-w-sm flex justify-between px-8 z-20 animate-fade-in" style={{animationDelay: '1s'}}>
            <span className="animate-pulse-arrow-left text-4xl text-red-400">←</span>
            <span className="animate-pulse-arrow-right text-4xl text-green-400">→</span>
          </div>
      )}

      {!isOnboardingActive && cards.length > 0 && (
          <div className={`absolute bottom-28 left-1/2 -translate-x-1/2 w-full max-w-sm flex justify-between px-8 z-20 transition-opacity duration-300 ${demoFinished ? 'opacity-70' : 'opacity-100'}`}>
                <button onClick={() => handleButtonClick('left')} className="w-16 h-16 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-lg flex flex-col items-center justify-center text-red-500 font-bold transition-transform active:scale-90">
                    <span className="text-2xl">←</span>
                    <span className="text-xs">Reject</span>
                </button>
                <button onClick={() => handleButtonClick('right')} className="w-16 h-16 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-lg flex flex-col items-center justify-center text-green-500 font-bold transition-transform active:scale-90">
                    <span className="text-2xl">→</span>
                    <span className="text-xs">Accept</span>
                </button>
          </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 pt-8 pb-8">
            <button onClick={() => onNavigate('hub')} className="px-5 py-2 font-semibold rounded-lg text-sm bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors">
                View More in Community →
            </button>
             <button onClick={onPostRequirement} className="px-5 py-2 font-semibold rounded-lg text-sm bg-purple-600 text-white hover:bg-purple-700">
                + Post a Requirement
            </button>
        </div>
    </div>
  );
};

export default StudentRequirements;
