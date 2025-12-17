import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import React from 'react';
import { cn } from '../../utils/cn.js';

export const FadeIn = ({ children, delay = 0, className }) => (
	<motion.div
		initial={{ opacity: 0, y: 10 }}
		animate={{ opacity: 1, y: 0 }}
		transition={{ duration: 0.5, delay }}
		className={className}
	>
		{children}
	</motion.div>
);

export const StaggerContainer = ({ children, className }) => (
	<motion.div
		initial="hidden"
		animate="visible"
		variants={{
			hidden: {},
			visible: { transition: { staggerChildren: 0.08 } },
		}}
		className={className}
	>
		{children}
	</motion.div>
);

export const SlideUpItem = ({ children, className }) => (
	<motion.div
		initial={{ opacity: 0, y: 20 }}
		animate={{ opacity: 1, y: 0 }}
		transition={{ type: 'spring', stiffness: 120, damping: 18 }}
		className={className}
	>
		{children}
	</motion.div>
);

export const TiltCard = ({ children, className }) => {
	const x = useMotionValue(0);
	const y = useMotionValue(0);

	const mouseX = useSpring(x, { stiffness: 500, damping: 100 });
	const mouseY = useSpring(y, { stiffness: 500, damping: 100 });

	const rotateX = useTransform(mouseY, [-0.5, 0.5], ['5deg', '-5deg']);
	const rotateY = useTransform(mouseX, [-0.5, 0.5], ['-5deg', '5deg']);

	const handleMouseMove = (e) => {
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
			style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
			className={cn('relative transition-all duration-200', className)}
		>
			{children}
		</motion.div>
	);
};

export const Spotlight = ({ className }) => {
	const mouseX = useMotionValue(0);
	const mouseY = useMotionValue(0);

	React.useEffect(() => {
		const handleMouseMove = (e) => {
			mouseX.set(e.clientX);
			mouseY.set(e.clientY);
		};
		window.addEventListener('mousemove', handleMouseMove);
		return () => window.removeEventListener('mousemove', handleMouseMove);
	}, [mouseX, mouseY]);

	return (
		<motion.div
			className={cn('pointer-events-none fixed inset-0 z-0 transition-opacity duration-300', className)}
			style={{
				background: useTransform(
					[mouseX, mouseY],
					([x, y]) => `radial-gradient(600px circle at ${x}px ${y}px, rgba(59, 130, 246, 0.08), transparent 80%)`,
				),
			}}
		/>
	);
};

export const TypewriterText = ({ text, className, delay = 0 }) => {
	const [displayedText, setDisplayedText] = React.useState('');
	const [currentIndex, setCurrentIndex] = React.useState(0);
	const [arrayIndex, setArrayIndex] = React.useState(0);

	React.useEffect(() => {
		const currentString = text[arrayIndex];
		if (currentIndex < currentString.length) {
			const timeout = setTimeout(() => {
				setDisplayedText((prev) => prev + currentString[currentIndex]);
				setCurrentIndex((prev) => prev + 1);
			}, 50);
			return () => clearTimeout(timeout);
		} else {
			// Optional: cycle through strings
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
