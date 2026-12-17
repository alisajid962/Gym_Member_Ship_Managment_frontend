import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * Top fixed gradient progress bar tracking page scroll position.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001
  });

  return <motion.div className="scroll-progress-bar" style={{ scaleX }} />;
}

/**
 * Scroll-view reveal animation container using IntersectionObserver via Framer Motion.
 */
export function ScrollReveal({
  children,
  delay = 0,
  direction = 'up',
  className = ''
}) {
  const offset =
    direction === 'up'
      ? { y: 28, x: 0 }
      : direction === 'down'
      ? { y: -24, x: 0 }
      : direction === 'left'
      ? { x: 28, y: 0 }
      : direction === 'right'
      ? { x: -28, y: 0 }
      : { x: 0, y: 0 };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1]
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered grid container & item for scroll-view card reveals.
 */
export function StaggerGrid({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.09
          }
        }
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerCard({ children, className = '' }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 22, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] }
        }
      }}
    >
      {children}
    </motion.div>
  );
}
