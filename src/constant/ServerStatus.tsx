import { useEffect, useState } from 'react';

const STATUS_URL = 'https://api.mcstatus.io/v2/status/java/const.seatide.net';
const POLL_INTERVAL = 60_000;
const LOADING_TEXT = '加载服务器状态中...';

interface McStatusPlayer {
	name_clean?: string;
	name_raw?: string;
}

interface McStatusResponse {
	online?: boolean;
	players?: {
		online?: number;
		max?: number;
		list?: McStatusPlayer[];
	};
}

type ServerStatusState =
	| { kind: 'loading' }
	| { kind: 'online'; online: number; max: number; players: string[] }
	| { kind: 'offline' }
	| { kind: 'error' };

function SignalIcon() {
	return (
		<svg
			className="signal-icon"
			viewBox="0 0 14 12"
			width="14"
			height="12"
			aria-hidden="true"
			focusable="false"
		>
			<rect className="signal-bar" x="0" y="8" width="2" height="4" />
			<rect className="signal-bar" x="3" y="6" width="2" height="6" />
			<rect className="signal-bar" x="6" y="4" width="2" height="8" />
			<rect className="signal-bar" x="9" y="2" width="2" height="10" />
			<rect className="signal-bar" x="12" y="0" width="2" height="12" />
		</svg>
	);
}

export default function ServerStatus() {
	const [state, setState] = useState<ServerStatusState>({ kind: 'loading' });

	useEffect(() => {
		let stopped = false;
		let timer: number | undefined;
		let controller: AbortController | undefined;

		function clearTimer() {
			if (timer !== undefined) {
				window.clearTimeout(timer);
				timer = undefined;
			}
		}

		function schedule() {
			if (stopped) return;
			clearTimer();
			timer = window.setTimeout(() => void refresh(), POLL_INTERVAL);
		}

		async function refresh() {
			controller?.abort();
			const ctrl = new AbortController();
			controller = ctrl;
			try {
				const res = await fetch(STATUS_URL, {
					signal: ctrl.signal,
					headers: { Accept: 'application/json' },
				});
				if (!res.ok) throw new Error(`HTTP ${res.status}`);
				const data = (await res.json()) as McStatusResponse;
				if (stopped || ctrl.signal.aborted) return;
				if (data.online) {
					const online = Number(data.players?.online ?? 0);
					const max = Number(data.players?.max ?? 0);
					const players = (Array.isArray(data.players?.list) ? data.players.list : [])
						.map((p) => (p.name_clean ?? p.name_raw ?? '').trim())
						.filter(Boolean);
					setState({ kind: 'online', online, max, players });
				} else {
					setState({ kind: 'offline' });
				}
			} catch {
				if (stopped || ctrl.signal.aborted) return;
				setState({ kind: 'error' });
			} finally {
				if (!stopped && controller === ctrl) schedule();
			}
		}

		function handleVisibilityChange() {
			if (stopped || document.visibilityState !== 'visible') return;
			clearTimer();
			void refresh();
		}

		setState({ kind: 'loading' });
		document.addEventListener('visibilitychange', handleVisibilityChange);
		void refresh();

		return () => {
			stopped = true;
			document.removeEventListener('visibilitychange', handleVisibilityChange);
			controller?.abort();
			clearTimer();
		};
	}, []);

	const showSignal = state.kind !== 'loading';
	const online = state.kind === 'online';
	const players = online ? state.players : [];
	const hasPopover = players.length > 0;
	const stateClass =
		state.kind === 'loading' ? 'is-loading' : online ? 'is-online' : 'is-offline';

	let title = '';
	let text = '';
	switch (state.kind) {
		case 'loading':
			text = LOADING_TEXT;
			break;
		case 'online':
			title = `服务器在线，当前 ${state.online}/${state.max} 人在线`;
			text = `${state.online}/${state.max} 在线`;
			break;
		case 'offline':
			title = '服务器当前离线';
			text = '离线';
			break;
		case 'error':
			title = '无法获取服务器状态';
			text = '状态不可用';
			break;
	}

	return (
		<div
			className={`server-status ${stateClass}`}
			role="status"
			aria-live="polite"
			title={showSignal && !hasPopover ? title : undefined}
			aria-label={hasPopover ? title : undefined}
			tabIndex={hasPopover ? 0 : undefined}
		>
			{showSignal ? (
				<>
					<span className="signal-icon-wrap">
						<SignalIcon />
					</span>
					<span>{text}</span>
				</>
			) : (
				text
			)}
			{hasPopover && (
				<div className="players-popover">
					<div className="players-popover-card">
						<div className="players-popover-title">在线玩家 ({players.length})</div>
						<ul className="players-popover-list">
							{players.map((name, index) => (
								<li key={`${index}-${name}`}>{name}</li>
							))}
						</ul>
					</div>
				</div>
			)}
		</div>
	);
}
