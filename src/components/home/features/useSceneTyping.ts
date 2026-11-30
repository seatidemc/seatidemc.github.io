import { useEffect, useRef, useState } from 'react';
import { scenes } from '@/content/home';
import { SCENE_TYPE_STEP } from './constants';

export type TypingState = { scene: number; count: number };

/**
 * Types out the active scene's body once. A scene seen before remembers its text and shows it
 * whole, and reduced motion skips the clock entirely.
 */
export function useSceneTyping(sceneIndex: number, reduced: boolean) {
	const [typing, setTyping] = useState<TypingState>({ scene: -1, count: 0 });
	const typedScenesRef = useRef(new Set<number>());
	const hasTyped = (index: number) => typedScenesRef.current.has(index);

	useEffect(() => {
		if (sceneIndex < 0) return;
		const body = scenes[sceneIndex].body;

		// Typing runs at most once per scene per page load: a scene seen before shows its text whole.
		if (reduced || typedScenesRef.current.has(sceneIndex)) {
			setTyping({ scene: sceneIndex, count: body.length });
			return;
		}

		typedScenesRef.current.add(sceneIndex);
		let count = 0;
		setTyping({ scene: sceneIndex, count });

		const interval = window.setInterval(() => {
			count += 1;
			setTyping({ scene: sceneIndex, count });
			if (count >= body.length) window.clearInterval(interval);
		}, SCENE_TYPE_STEP);
		return () => window.clearInterval(interval);
	}, [sceneIndex, reduced]);

	return { typing, hasTyped };
}