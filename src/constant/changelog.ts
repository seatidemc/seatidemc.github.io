import { marked } from 'marked';

const modules = import.meta.glob('./changelog/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const DATE_FILE = /^\.\/changelog\/(\d{4}-\d{2}-\d{2})\.md$/;

export interface ChangelogEntry {
	date: string;
	html: string;
}

export const changelogEntries: ChangelogEntry[] = Object.entries(modules)
	.flatMap(([path, markdown]) => {
		const match = DATE_FILE.exec(path);
		if (!match) return [];
		return [
			{
				date: match[1],
				html: marked.parse(markdown, { async: false, gfm: true })
			}
		];
	})
	.sort((a, b) => b.date.localeCompare(a.date));
