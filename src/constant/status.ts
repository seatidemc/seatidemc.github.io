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

const SIGNAL_SVG =
	'<svg class="signal-icon" viewBox="0 0 14 12" width="14" height="12" aria-hidden="true" focusable="false">' +
	'<rect class="signal-bar" x="0" y="8" width="2" height="4"/>' +
	'<rect class="signal-bar" x="3" y="6" width="2" height="6"/>' +
	'<rect class="signal-bar" x="6" y="4" width="2" height="8"/>' +
	'<rect class="signal-bar" x="9" y="2" width="2" height="10"/>' +
	'<rect class="signal-bar" x="12" y="0" width="2" height="12"/>' +
	'</svg>';

export interface ServerStatusHandle {
	element: HTMLElement;
	start: () => void;
	stop: () => void;
}

export function createServerStatus(): ServerStatusHandle {
	const root = document.createElement('div');
	root.className = 'server-status is-loading';
	root.setAttribute('role', 'status');
	root.setAttribute('aria-live', 'polite');

	let stopped = false;
	let timer: number | undefined;
	let controller: AbortController | undefined;

	function resetRoot(state: string) {
		root.className = `server-status ${state}`;
		root.removeAttribute('title');
		root.removeAttribute('aria-label');
		root.removeAttribute('tabindex');
	}

	function renderText(text: string, state: string) {
		resetRoot(state);
		root.replaceChildren(document.createTextNode(text));
	}

	function renderSignal(text: string, state: string, title: string, players: string[] = []) {
		resetRoot(state);
		const icon = document.createElement('span');
		icon.className = 'signal-icon-wrap';
		icon.innerHTML = SIGNAL_SVG;
		const label = document.createElement('span');
		label.textContent = text;
		root.replaceChildren(icon, label);

		if (players.length === 0) {
			root.title = title;
			return;
		}

		root.setAttribute('aria-label', title);
		root.tabIndex = 0;

		const popover = document.createElement('div');
		popover.className = 'players-popover';
		const card = document.createElement('div');
		card.className = 'players-popover-card';
		const heading = document.createElement('div');
		heading.className = 'players-popover-title';
		heading.textContent = `在线玩家 (${players.length})`;
		const list = document.createElement('ul');
		list.className = 'players-popover-list';
		for (const name of players) {
			const item = document.createElement('li');
			item.textContent = name;
			list.append(item);
		}
		card.append(heading, list);
		popover.append(card);
		root.append(popover);
	}

	function renderLoading() {
		renderText(LOADING_TEXT, 'is-loading');
	}

	function renderOnline(online: number, max: number, players: string[]) {
		const title = `服务器在线，当前 ${online}/${max} 人在线`;
		renderSignal(`${online}/${max} 在线`, 'is-online', title, players);
	}

	function renderOffline() {
		renderSignal('离线', 'is-offline', '服务器当前离线');
	}

	function renderError() {
		renderSignal('状态不可用', 'is-offline', '无法获取服务器状态');
	}

	function clearTimer() {
		if (timer !== undefined) {
			window.clearTimeout(timer);
			timer = undefined;
		}
	}

	function schedule() {
		if (stopped) return;
		clearTimer();
		timer = window.setTimeout(refresh, POLL_INTERVAL);
	}

	function handleVisibilityChange() {
		if (stopped || document.visibilityState !== 'visible') return;
		clearTimer();
		void refresh();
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
				renderOnline(online, max, players);
			} else {
				renderOffline();
			}
		} catch {
			if (stopped || ctrl.signal.aborted) return;
			renderError();
		} finally {
			if (!stopped && controller === ctrl) schedule();
		}
	}

	return {
		element: root,
		start() {
			stopped = false;
			renderLoading();
			document.addEventListener('visibilitychange', handleVisibilityChange);
			void refresh();
		},
		stop() {
			stopped = true;
			document.removeEventListener('visibilitychange', handleVisibilityChange);
			controller?.abort();
			clearTimer();
		},
	};
}
