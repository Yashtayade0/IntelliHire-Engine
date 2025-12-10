
import { useFavorites } from "../contexts/FavoritesContext";
import { FavoritesPanel } from "../components/FavoritesPanel";

export default function FavoritesPage() {
    const { favorites, removeFavorite } = useFavorites();

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Favorites</h1>
            <FavoritesPanel favorites={favorites} onRemove={removeFavorite} />
        </div>
    );
}
