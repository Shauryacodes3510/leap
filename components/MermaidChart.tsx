import React, { useEffect, useRef, useId } from 'react';
import { useTheme } from '../contexts/ThemeContext';

declare global {
    interface Window {
        mermaid: any;
    }
}

interface MermaidChartProps {
  chart: string;
}

const MermaidChart: React.FC<MermaidChartProps> = ({ chart }) => {
  const { theme } = useTheme();
  const [svg, setSvg] = React.useState<string | null>(null);
  const chartId = useId();
  const sanitizedId = `mermaid-chart-${chartId.replace(/:/g, '')}`;

  useEffect(() => {
    let isMounted = true;
    
    const renderMermaid = async () => {
      if (!isMounted || !chart) {
        return;
      }
      
      if (!window.mermaid) {
        console.error("Mermaid library is not loaded.");
        if (isMounted) {
            setSvg(`<div class="text-red-500 dark:text-red-400 p-4">
              <p><strong>Flowchart Error</strong></p>
              <p>Mermaid.js library failed to load. Please check your internet connection or ad-blocker.</p>
            </div>`);
        }
        return;
      }
      
      try {
        const themeConfig = theme === 'dark' 
        ? {
            theme: 'dark',
            themeVariables: {
              'primaryColor': '#0f172a',
              'primaryTextColor': '#e2e8f0',
              'primaryBorderColor': '#38bdf8',
              'lineColor': '#475569',
              'textColor': '#e2e8f0',
              'mainBkg': '#0f172a',
              'nodeBorder': '#38bdf8',
            }
        } : {
            theme: 'default',
            themeVariables: {
                'primaryColor': '#ffffff',
                'primaryTextColor': '#1e293b',
                'primaryBorderColor': '#a855f7',
                'lineColor': '#64748b',
                'textColor': '#1e293b',
            }
        };

        window.mermaid.initialize({ 
          startOnLoad: false, 
          securityLevel: 'loose',
          fontFamily: '"Inter", sans-serif',
          ...themeConfig,
        });

        const { svg: renderedSvg } = await window.mermaid.render(sanitizedId, chart);
        if (isMounted) {
          setSvg(renderedSvg);
        }
      } catch (e: any) {
        console.error("Mermaid rendering failed:", e);
        if (isMounted) {
          const escapeHtml = (unsafe: string) => 
            unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
          
          setSvg(`<div class="text-amber-600 dark:text-amber-400 p-4 text-sm text-left">
            <p class="font-semibold">⚠️ Diagram could not be rendered.</p>
            <p class="text-xs text-slate-500 dark:text-slate-500 mb-2">Displaying raw diagram code instead:</p>
            <pre class="mt-2 whitespace-pre-wrap text-xs bg-slate-200 dark:bg-slate-800 p-2 rounded-md text-slate-700 dark:text-slate-300">${escapeHtml(chart)}</pre>
          </div>`);
        }
      }
    };
    
    // Reset to loading state before rendering a new chart
    setSvg(null);
    renderMermaid();
    
    return () => {
      isMounted = false;
    }
  }, [chart, sanitizedId, theme]);

  if (!svg) {
    return <div className="flex justify-center p-4 min-h-[100px] items-center text-slate-500 dark:text-slate-400">Loading flowchart...</div>;
  }

  return <div 
    className="flex justify-center p-2 rounded-lg bg-slate-100/50 dark:bg-slate-900/50 border border-slate-300/70 dark:border-slate-700/50"
    dangerouslySetInnerHTML={{ __html: svg }}
    ></div>;
};

export default MermaidChart;