
import { cn } from "../utils/cn";

interface SkillsPillListProps {
    skills: string[];
    className?: string;
    onSkillClick?: (skill: string) => void;
}

export function SkillsPillList({ skills, className, onSkillClick }: SkillsPillListProps) {
    if (!skills || skills.length === 0) return null;

    return (
        <div className={cn("flex flex-wrap gap-2", className)}>
            {skills.map((skill, index) => (
                <span
                    key={`${skill}-${index}`}
                    onClick={() => onSkillClick?.(skill)}
                    className={cn(
                        "inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10 transition-colors",
                        onSkillClick && "cursor-pointer hover:bg-blue-100"
                    )}
                >
                    {skill}
                </span>
            ))}
        </div>
    );
}
