import React from 'react';

interface LuxuryIconProps {
  icon: React.ComponentType<any> | string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'gold' | 'slate' | 'glow';
  className?: string;
}

/**
 * LuxuryIcon wraps any standard Lucide icon or custom image URL and applies high-end custom styling,
 * including gold metallic gradients, glassmorphism backplates, and subtle glowing shadows.
 */
export default function LuxuryIcon({
  icon,
  size = 'md',
  variant = 'gold',
  className = ''
}: LuxuryIconProps) {
  
  // Size classes
  const sizeClasses = {
    sm: 'h-8 w-8 p-1.5 rounded-lg text-xs',
    md: 'h-10 w-10 p-2.5 rounded-xl text-sm',
    lg: 'h-14 w-14 p-3.5 rounded-2xl text-lg',
    xl: 'h-24 w-24 p-2 rounded-2xl text-xl'
  };

  // Base icon size mapping
  const iconSizes = {
    sm: 16,
    md: 20,
    lg: 28,
    xl: 66
  };

  // Variant design systems
  const variantClasses = {
    // Luxury Metallic Gold with subtle reflection
    gold: 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:via-slate-900 dark:to-black border border-accent/40 text-accent shadow-luxury hover:border-accent transition-all duration-300 transform hover:-translate-y-0.5',
    // Elegant Slate Glass plate
    slate: 'bg-white/60 dark:bg-card-dark/60 backdrop-blur-md border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 shadow-sm hover:text-accent hover:border-accent/40 transition-all duration-300',
    // Gold Radial Glow Backlight
    glow: 'bg-accent/15 border border-accent/30 text-accent shadow-[0_0_15px_rgba(212,175,55,0.25)] hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all duration-300'
  };

  // Detect custom images (URLs or base64)
  const isCustomImage = typeof icon === 'string' && (
    icon.startsWith('http') || 
    icon.startsWith('/') || 
    icon.startsWith('data:image') || 
    icon.startsWith('blob:') ||
    icon.includes('.')
  );

  // If it is a custom image, override padding to p-0 so the image touches the borders (เต็มขอบ)
  const sizeClass = sizeClasses[size];
  const finalSizeClass = isCustomImage
    ? sizeClass.split(' ').map(c => c.startsWith('p-') ? 'p-0' : c).join(' ')
    : sizeClass;

  return (
    <div 
      className={`flex items-center justify-center flex-shrink-0 cursor-pointer overflow-hidden ${finalSizeClass} ${variantClasses[variant]} ${className}`}
      style={{
        // Apply smooth golden drop shadow on the vector path itself
        filter: variant === 'gold' || variant === 'glow' ? 'drop-shadow(0 2px 4px rgba(212, 175, 55, 0.3))' : 'none'
      }}
    >
      {isCustomImage ? (
        <img 
          src={icon as string} 
          alt="luxury-icon" 
          className="w-full h-full object-cover" 
        />
      ) : (
        (() => {
          const IconComponent = icon as React.ComponentType<any>;
          return IconComponent ? (
            <IconComponent 
              size={iconSizes[size]} 
              className="stroke-[2.2] animate-pulse-subtle" 
            />
          ) : null;
        })()
      )}
    </div>
  );
}

