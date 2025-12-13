import React from 'react';

const FavoritesContext = React.createContext(undefined);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = React.useState(() => {
    try {
      const saved = localStorage.getItem('favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  React.useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const addFavorite = (job) => {
    setFavorites((prev) => {
      if (prev.some((f) => f.id === job.id)) return prev;
      return [...prev, job];
    });
  };

  const removeFavorite = (jobId) => {
    setFavorites((prev) => prev.filter((f) => f.id !== jobId));
  };

  const isFavorite = (jobId) => favorites.some((f) => f.id === jobId);

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = React.useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
}
