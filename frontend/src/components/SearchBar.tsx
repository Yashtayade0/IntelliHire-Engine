import * as React from "react";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { Search, MapPin } from "lucide-react";
import type { SearchParams } from "../types";

interface SearchBarProps {
    onSearch: (params: SearchParams) => void;
    initialQuery?: string;
    initialLocation?: string;
    isLoading?: boolean;
}

export function SearchBar({ onSearch, initialQuery = "", initialLocation = "", isLoading }: SearchBarProps) {
    const [query, setQuery] = React.useState(initialQuery);
    const [location, setLocation] = React.useState(initialLocation);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSearch({ query, location });
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                    type="text"
                    placeholder="Job title, keywords, or company"
                    className="pl-10"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <Input
                    type="text"
                    placeholder="Location (City, State, Zip)"
                    className="pl-10"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                />
            </div>

            <Button type="submit" isLoading={isLoading} className="md:w-32">
                Search
            </Button>
        </form>
    );
}
