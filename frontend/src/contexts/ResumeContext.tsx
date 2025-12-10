import * as React from "react";
import type { Resume } from "../types";

interface ResumeContextType {
    resume: Resume | null;
    setResume: (resume: Resume | null) => void;
}

const ResumeContext = React.createContext<ResumeContextType | undefined>(undefined);

export function ResumeProvider({ children }: { children: React.ReactNode }) {
    const [resume, setResume] = React.useState<Resume | null>(() => {
        try {
            const saved = localStorage.getItem("resume");
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });

    React.useEffect(() => {
        if (resume) {
            localStorage.setItem("resume", JSON.stringify(resume));
        } else {
            localStorage.removeItem("resume");
        }
    }, [resume]);

    return (
        <ResumeContext.Provider value={{ resume, setResume }}>
            {children}
        </ResumeContext.Provider>
    );
}

export function useResume() {
    const context = React.useContext(ResumeContext);
    if (context === undefined) {
        throw new Error("useResume must be used within a ResumeProvider");
    }
    return context;
}
