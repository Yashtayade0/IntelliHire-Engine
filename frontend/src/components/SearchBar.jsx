import { useState } from 'react';
import { Button } from './ui/Button.jsx';

export default function SearchBar({ onSearch, initialQuery = 'backend engineer' }) {
	const [query, setQuery] = useState(initialQuery);

	const handleSubmit = (e) => {
		e.preventDefault();
		onSearch?.(query);
	};

	return (
		<form onSubmit={handleSubmit} className="flex gap-2 items-center">
			<input
				type="text"
				value={query}
				onChange={(e) => setQuery(e.target.value)}
				className="flex-1 border border-gray-200 rounded-md px-3 py-2"
				placeholder="Search jobs (e.g., backend engineer)"
			/>
			<Button type="submit" variant="primary">Search</Button>
		</form>
	);
}

