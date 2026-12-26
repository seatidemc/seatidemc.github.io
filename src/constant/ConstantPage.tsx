import '@fontsource/lato/latin-400.css';
import '@fontsource/lato/latin-700.css';
import './style.css';
import ConstantContent from './ConstantContent';

export default function ConstantPage() {
	return (
		<div className="constant-root min-h-screen bg-white text-slate-900">
			<ConstantContent />
		</div>
	);
}
