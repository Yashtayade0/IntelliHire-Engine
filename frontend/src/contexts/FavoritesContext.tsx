import * as React from "react";
import type { Job } from "../types";

interface FavoritesContextType {
    favorites: Job[];
    addFavorite: (job: Job) => void;
    removeFavorite: (jobId: string) => void;
    isFavorite: (jobId: string) => boolean;
}

const FavoritesContext = React.createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
    const [favorites, setFavorites] = React.useState<Job[]>(() => {
        try {
            const saved = localStorage.getItem("favorites");
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    React.useEffect(() => {
        localStorage.setItem("favorites", JSON.stringify(favorites));
    }, [favorites]);

    const addFavorite = (job: Job) => {
        setFavorites((prev) => {
            if (prev.some((f) => f.id === job.id)) return prev;
            return [...prev, job];
        });
    };

    const removeFavorite = (jobId: string) => {
        setFavorites((prev) => prev.filter((field) => field.id !== jobId));
    };

    const isFavorite = (jobId: string) => {
        return favorites.some((f) => f.id === jobId);
    };

    return (
        <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    const context = React.useContext(FavoritesContext);
    if (context === undefined) {
        throw new Error("useFavorites must be used within a FavoritesProvider");
    }
    return context;
}
