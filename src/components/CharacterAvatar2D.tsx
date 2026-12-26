import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export type CharacterOutfit = 'jacket' | 'navy';

interface CharacterAvatar2DProps {
  outfit?: CharacterOutfit;
  isDark: boolean;
}

const CHARACTER_IMAGE_SRC = '/assets/aistudio/image_ae92aa91.png';

export function CharacterAvatar2D({ isDark }: CharacterAvatar2DProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Smooth spring-damped pointer tracking for subtle parallax & tilt
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const lookX = useSpring(rawX, { stiffness: 150, damping: 22 });
  const lookY = useSpring(rawY, { stiffness: 150, damping: 22 });

  const shiftX = useTransform(lookX, [-1, 1], [-8, 8]);
  const shiftY = useTransform(lookY, [-1, 1], [-5, 5]);
  const tilt = useTransform(lookX, [-1, 1], [-3.2, 3.2]);

  useEffect(() => {
    const handleMove = (e: PointerEvent | MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      rawX.set(Math.max(-1, Math.min(1, nx)));
      rawY.set(Math.max(-1, Math.min(1, ny)));
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('mousemove', handleMove);
    };
  }, [rawX, rawY]);

  return (
    <div
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      aria-label="Personaje 2D de Ángel Rodríguez"
      className={`relative h-full w-full overflow-hidden rounded-full ${
        isDark ? 'bg-[#8d8e94]' : 'bg-[#d9e0e8]'
      }`}
    >
      {/* Gentle breathing wrapper */}
      <motion.div
        className="h-full w-full"
        animate={{ y: isHovered ? -3 : [0, -2.5, 0] }}
        transition={
          isHovered
            ? { duration: 0.24 }
            : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
        }
      >
        {/* Cursor-tracking image scaled slightly to crop outer card border cleanly */}
        <motion.img
          src={CHARACTER_IMAGE_SRC}
          alt="Personaje 2D de Ángel Rodríguez"
          draggable={false}
          style={{
            x: shiftX,
            y: shiftY,
            rotate: tilt,
            scale: 1.18,
          }}
          className="block h-full w-full select-none object-cover object-[50%_78%]"
        />
      </motion.div>

      {/* Subtle inner vignette ring to blend seamlessly with dark/light banner themes */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ${
          isDark ? 'ring-black/25' : 'ring-black/10'
        }`}
      />
    </div>
  );
}
