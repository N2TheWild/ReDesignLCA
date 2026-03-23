import { useState, useRef, useCallback, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';

interface SliderCaptchaProps {
  onVerified: () => void;
}

const PUZZLE_SIZE = 44;
const TRACK_HEIGHT = 160;
const TOLERANCE = 6;

const SliderCaptcha = ({ onVerified }: SliderCaptchaProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [sliderX, setSliderX] = useState(0);
  const [verified, setVerified] = useState(false);
  const [targetX, setTargetX] = useState(0);
  const [failed, setFailed] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);

  // Generate a random target position on mount
  useEffect(() => {
    if (trackRef.current) {
      const trackWidth = trackRef.current.offsetWidth;
      const minX = trackWidth * 0.4;
      const maxX = trackWidth - PUZZLE_SIZE - 10;
      setTargetX(Math.floor(Math.random() * (maxX - minX) + minX));
    }
  }, []);

  const handleStart = useCallback((clientX: number) => {
    if (verified) return;
    setIsDragging(true);
    setFailed(false);
    startXRef.current = clientX - sliderX;
  }, [sliderX, verified]);

  const handleMove = useCallback((clientX: number) => {
    if (!isDragging || !trackRef.current || verified) return;
    const trackWidth = trackRef.current.offsetWidth;
    const newX = Math.max(0, Math.min(clientX - startXRef.current, trackWidth - PUZZLE_SIZE));
    setSliderX(newX);
  }, [isDragging, verified]);

  const handleEnd = useCallback(() => {
    if (!isDragging || verified) return;
    setIsDragging(false);
    
    if (Math.abs(sliderX - targetX) <= TOLERANCE) {
      setVerified(true);
      onVerified();
    } else {
      setFailed(true);
      setSliderX(0);
      // Reset target to new position
      if (trackRef.current) {
        const trackWidth = trackRef.current.offsetWidth;
        const minX = trackWidth * 0.4;
        const maxX = trackWidth - PUZZLE_SIZE - 10;
        setTargetX(Math.floor(Math.random() * (maxX - minX) + minX));
      }
    }
  }, [isDragging, sliderX, targetX, verified, onVerified]);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX);
    const onMouseUp = () => handleEnd();
    const onTouchMove = (e: TouchEvent) => handleMove(e.touches[0].clientX);
    const onTouchEnd = () => handleEnd();

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', onTouchEnd);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [isDragging, handleMove, handleEnd]);

  if (verified) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 border border-primary/30">
        <CheckCircle className="h-5 w-5 text-primary" />
        <span className="text-sm font-medium text-primary">Verified — you're human!</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">
        Slide the puzzle piece to verify you're human
      </p>

      {/* Image area with puzzle cutout */}
      <div className="relative w-full rounded-lg overflow-hidden border border-border" style={{ height: TRACK_HEIGHT }}>
        {/* Background pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/30 to-secondary">
          {/* Decorative shapes */}
          <div className="absolute top-4 left-8 w-16 h-16 rounded-full bg-primary/15" />
          <div className="absolute bottom-6 right-12 w-20 h-12 rounded-lg bg-primary/10 rotate-12" />
          <div className="absolute top-1/2 left-1/3 w-12 h-12 rounded-md bg-accent/20 -rotate-6" />
          <div className="absolute top-8 right-1/4 w-10 h-10 rounded-full bg-secondary/40" />
          <div className="absolute bottom-4 left-1/4 w-14 h-8 rounded-lg bg-primary/8 rotate-3" />
        </div>

        {/* Target slot (where puzzle piece goes) */}
        <div
          className="absolute top-1/2 -translate-y-1/2 border-2 border-dashed border-primary/60 rounded-md bg-primary/5"
          style={{
            left: targetX,
            width: PUZZLE_SIZE,
            height: PUZZLE_SIZE,
          }}
        />

        {/* Draggable puzzle piece */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 rounded-md cursor-grab active:cursor-grabbing shadow-lg transition-colors ${
            isDragging ? 'bg-primary scale-105' : 'bg-primary/80 hover:bg-primary'
          }`}
          style={{
            left: sliderX,
            width: PUZZLE_SIZE,
            height: PUZZLE_SIZE,
            transition: isDragging ? 'none' : 'left 0.3s ease',
          }}
          onMouseDown={(e) => handleStart(e.clientX)}
          onTouchStart={(e) => handleStart(e.touches[0].clientX)}
        >
          <div className="w-full h-full flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-primary-foreground">
              <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Failed message */}
      {failed && (
        <p className="text-xs text-destructive font-medium animate-in fade-in">
          Not quite — try again!
        </p>
      )}
    </div>
  );
};

export default SliderCaptcha;
