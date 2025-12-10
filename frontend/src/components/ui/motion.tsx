import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import React from "react";
import { cn } from "../../utils/cn";

// --- Fade In Animation ---
export const FadeIn = ({ children, delay = 0, className }: { children: React.ReactNode, delay?: number, className?: string }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay }}
        className={className}
    >
        {children}
    </motion.div>
);

// --- Slide Up Stagger Animation ---
// Wrap list items in this container
export const StaggerContainer = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <motion.div
        initial="hidden"
        animate="visible"
        variants={{
            visible: { transition: { staggerChildren: 0.1 } }
        }}
        className={className}
    >
        {children}
    </motion.div>
);

export const SlideUpItem = ({ children, className }: { children: React.ReactNode, className?: string }) => (
    <motion.div
        variants={{
            hidden: { opacity: 0, y: 20 },
            visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
        }}
        className={className}
    >
        {children}
    </motion.div>
);

// --- 3D Tilt Card ---
export const TiltCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseX = useSpring(x, { stiffness: 500, damping: 100 });
    const mouseY = useSpring(y, { stiffness: 500, damping: 100 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["5deg", "-5deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-5deg", "5deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseXVal = e.clientX - rect.left;
        const mouseYVal = e.clientY - rect.top;
        const xPct = mouseXVal / width - 0.5;
        const yPct = mouseYVal / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className={cn("relative transition-all duration-200", className)}
        >
            {children}
        </motion.div>
    );
};

// --- Spotlight Effect ---
export const Spotlight = ({ className }: { className?: string }) => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    React.useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        }
        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [mouseX, mouseY]);

    return (
        <motion.div
            className={cn("pointer-events-none fixed inset-0 z-0 transition-opacity duration-300", className)}
            style={{
                background: useTransform(
                    [mouseX, mouseY],
                    ([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, rgba(59, 130, 246, 0.08), transparent 80%)`
                )
            }}
        />
    );
};

// --- Typewriter Effect ---
export const TypewriterText = ({ text, className, delay = 0 }: { text: string[], className?: string, delay?: number }) => {
    const [displayedText, setDisplayedText] = React.useState("");
    const [currentIndex, setCurrentIndex] = React.useState(0);
    const [arrayIndex, setArrayIndex] = React.useState(0);

    React.useEffect(() => {
        const currentString = text[arrayIndex];
        if (currentIndex < currentString.length) {
            const timeout = setTimeout(() => {
                setDisplayedText(prev => prev + currentString[currentIndex]);
                setCurrentIndex(prev => prev + 1);
            }, 50); // Typing speed
            return () => clearTimeout(timeout);
        } else {
            // Optional: Cycle through strings or stop
        }
    }, [currentIndex, arrayIndex, text]);

    return (
        <span className={className}>
            {displayedText}
            <motion.span
                animate={{ opacity: [0, 1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="inline-block w-[2px] h-[1em] bg-blue-600 ml-1 align-middle"
            />
        </span>
    );
};
