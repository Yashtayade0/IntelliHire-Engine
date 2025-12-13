import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from './ui/Card.jsx';
import { Button } from './ui/Button.jsx';
import { MapPin, Building2, Trash } from 'lucide-react';

export function FavoritesPanel({ favorites = [], onRemove }) {
	if (!favorites.length) {
		return (
			<Card className="p-6">
				<p className="text-gray-600">No favorites saved yet.</p>
			</Card>
		);
	}

	return (
		<div className="space-y-4">
			{favorites.map((job) => (
				<Card key={job.id} className="">
					<CardHeader className="pb-2">
						<CardTitle className="flex items-center gap-2">
							{job.title}
							<span className="text-sm text-gray-500 font-normal">@ {job.company}</span>
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex items-center gap-4 text-sm text-gray-600">
							<span className="flex items-center gap-1"><Building2 size={14} /> {job.company}</span>
							<span className="flex items-center gap-1"><MapPin size={14} /> {job.location}</span>
						</div>
						<div className="mt-3 flex justify-end">
							<Button variant="outline" size="sm" onClick={() => onRemove?.(job.id)} className="gap-2">
								<Trash size={14} /> Remove
							</Button>
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
