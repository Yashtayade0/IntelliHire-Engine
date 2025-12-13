import React from 'react';

export function SkillsPillList({ skills = [] }) {
	return (
		<div className="flex flex-wrap gap-2">
			{skills.map((skill) => (
				<span key={skill} className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-xs border border-blue-100">
					{skill}
				</span>
			))}
		</div>
	);
}
