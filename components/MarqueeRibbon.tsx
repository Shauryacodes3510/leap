import React from 'react';
import { MarqueeConfig } from '../types';

interface MarqueeRibbonProps {
    config: MarqueeConfig;
}

const MarqueeRibbon: React.FC<MarqueeRibbonProps> = ({ config }) => {
    const { text, background_color, text_color, direction, height, speed } = config;

    const animationName = `marquee-${direction}`;
    const animationDuration = `${speed}s`;

    return (
        <>
            <div
                style={{
                    backgroundColor: background_color,
                    color: text_color,
                    height: `${height}px`,
                }}
                className="w-full overflow-hidden flex items-center group"
            >
                <div
                    style={{ animation: `${animationName} ${animationDuration} linear infinite` }}
                    className="flex-shrink-0 flex items-center whitespace-nowrap group-hover:[animation-play-state:paused]"
                >
                    {/* Duplicate text content for a seamless loop */}
                    <span className="px-12 font-semibold text-sm tracking-wider">{text}</span>
                    <span className="px-12 font-semibold text-sm tracking-wider">{text}</span>
                    <span className="px-12 font-semibold text-sm tracking-wider">{text}</span>
                    <span className="px-12 font-semibold text-sm tracking-wider">{text}</span>
                </div>
            </div>
            <style>
                {`
                    @keyframes marquee-left {
                        from { transform: translateX(0); }
                        to { transform: translateX(-50%); }
                    }
                    @keyframes marquee-right {
                        from { transform: translateX(-50%); }
                        to { transform: translateX(0); }
                    }
                `}
            </style>
        </>
    );
};

export default MarqueeRibbon;