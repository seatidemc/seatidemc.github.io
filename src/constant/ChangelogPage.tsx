import '@fontsource/lato/latin-400.css';
import '@fontsource/lato/latin-700.css';
import './style.css';
import ChangelogContent from './ChangelogContent';

export default function ChangelogPage() {
	return (
		<div className="constant-root min-h-screen bg-white text-slate-900">
			<ChangelogContent />
		</div>
	);
}
