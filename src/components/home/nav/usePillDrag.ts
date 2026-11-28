import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { animate, useMotionValue } from 'motion/react';
import {
	DRAG_THRESHOLD,
	DRAG_WIDTH,
	EASE_SOFT,
	SLIDER_SPRING,
	idOf,
	navItems,
	nearestItem,
	type PillDrag
} from './config';

type Options = {
	barActive: boolean;
	/** Section the pill currently rests on. */
	pillSection: string;
	reduced: boolean | null;
	/** Settle the active section and glass onto `id` in the same commit the held pill leaves. */
	onSelect: (id: string) => void;
};

/**
 * The active pill as a draggable object: pressing the lit item holds its glass, dragging carries
 * it across the row, and releasing snaps it onto the item underneath before navigating there.
 */
export function usePillDrag({ barActive, pillSection, reduced, onSelect }: Options) {
	/** The list and its items, measured while the active pill is being dragged. */
	const listRef = useRef<HTMLDivElement | null>(null);
	const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
	/** 加入 sits beside the list; the held pill measures it too, so it can travel there. */
	const joinRef = useRef<HTMLAnchorElement | null>(null);
	/** The bar itself: the held pill is laid out in its space and passes over every item. */
	const navRef = useRef<HTMLElement | null>(null);
	const dragRef = useRef<PillDrag | null>(null);
	/** Set for the click a drag leaves behind, so the release does not also click its item. */
	const suppressClick = useRef(false);
	/** Stops the snap a released pill is travelling on, if one is still running. */
	const settleRef = useRef<(() => void) | null>(null);
	/** Bumped whenever a drag starts or is cancelled, so a stale snap cannot land or navigate. */
	const dragEpoch = useRef(0);

	/** Index of the item the dragged pill is over, or null when the pill is at rest. */
	const [dragIndex, setDragIndex] = useState<number | null>(null);
	const dragX = useMotionValue(0);
	const dragWidth = useMotionValue(0);
	const dragTop = useMotionValue(0);
	const dragHeight = useMotionValue(0);
	const dragScale = useMotionValue(1);

	/** A press on the lit item holds its pill, ready to be dragged across the others. */
	const startPillDrag = (event: ReactPointerEvent<HTMLAnchorElement>, index: number) => {
		// A new press starts a new interaction; only the click a drag leaves behind is blocked.
		suppressClick.current = false;
		if (!barActive || dragRef.current) return;
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		if (pillSection !== idOf(index)) return;
		const list = listRef.current;
		// The links are only laid out once the bar condenses; narrower than that there is no slider.
		if (!list || !list.offsetWidth) return;

		// A press before the last release finished snapping takes the pill back from the snap.
		dragEpoch.current += 1;
		if (settleRef.current) {
			settleRef.current();
			settleRef.current = null;
			dragScale.set(1);
			setDragIndex(null);
		}

		// Layout pixels, not screen boxes: the item under the press may be mid-scale, and the pill
		// should leave at its resting size. Boxes are measured in the bar's own space, so the pill can
		// travel from the first link all the way onto 加入 without passing a boundary.
		const nav = navRef.current;
		if (!nav) return;
		const baseLeft = list.offsetLeft;
		const baseTop = list.offsetTop;
		const items = itemRefs.current.map((el) => ({
			left: baseLeft + (el?.offsetLeft ?? 0),
			width: el?.offsetWidth ?? 0,
			top: baseTop + (el?.offsetTop ?? 0),
			height: el?.offsetHeight ?? 0
		}));
		// 加入 sits beside the list rather than in it; it is already measured against the bar.
		const join = joinRef.current;
		if (join) {
			items.push({
				left: join.offsetLeft,
				width: join.offsetWidth,
				top: join.offsetTop,
				height: join.offsetHeight
			});
		}
		// A press that resolves to no measured item has nothing to hold.
		if (!items[index]) return;
		const navLeft = nav.getBoundingClientRect().left + nav.clientLeft;
		dragRef.current = {
			pointerId: event.pointerId,
			startX: event.clientX,
			grab: event.clientX - (navLeft + items[index].left),
			moved: false,
			index,
			items,
			left: Math.min(...items.map((item) => item.left)),
			right: Math.max(...items.map((item) => item.left + item.width))
		};
		event.currentTarget.setPointerCapture(event.pointerId);
	};

	const movePillDrag = (event: ReactPointerEvent<HTMLAnchorElement>) => {
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== event.pointerId) return;

		if (!drag.moved) {
			if (Math.abs(event.clientX - drag.startX) < DRAG_THRESHOLD) return;
			// The pill leaves its item only once the pointer commits to a drag.
			drag.moved = true;
			const source = drag.items[drag.index];
			dragX.set(source.left);
			dragWidth.set(source.width);
			dragTop.set(source.top);
			dragHeight.set(source.height);
			setDragIndex(drag.index);
			// The item is held at its press scale; the pill leaves at that size and settles open.
			if (!reduced) {
				dragScale.set(0.96);
				animate(dragScale, 1, { duration: 0.16, ease: EASE_SOFT });
			}
		}

		const nav = navRef.current;
		if (!nav) return;
		const localX = event.clientX - (nav.getBoundingClientRect().left + nav.clientLeft);
		dragX.set(
			Math.min(
				Math.max(localX - drag.grab, drag.left),
				Math.max(drag.left, drag.right - dragWidth.get())
			)
		);

		const index = nearestItem(localX, drag.items);
		if (index !== drag.index) {
			drag.index = index;
			const target = drag.items[index];
			const reshape = reduced ? { duration: 0 } : DRAG_WIDTH;
			animate(dragWidth, target.width, reshape);
			// 加入 sits at a slightly different height than the links; follow it as well.
			animate(dragTop, target.top, reshape);
			animate(dragHeight, target.height, reshape);
			setDragIndex(index);
		}
	};

	/** Sit the pill on the item it was released over, then go there. */
	const finishPillDrag = (index: number, epoch: number) => {
		// A fresh drag or a cancel took over before the snap landed.
		if (dragRef.current || epoch !== dragEpoch.current) return;
		const id = idOf(index);
		setDragIndex(null);
		// Move the glass in the same commit the dragged pill leaves, so the handoff has no gap.
		onSelect(id);
		document.getElementById(id)?.scrollIntoView({
			behavior: reduced ? 'auto' : 'smooth',
			block: 'start'
		});
		const { href } = navItems[index];
		if (window.location.hash !== href) window.history.pushState(null, '', href);
	};

	const endPillDrag = (event: ReactPointerEvent<HTMLAnchorElement>) => {
		const drag = dragRef.current;
		if (!drag || drag.pointerId !== event.pointerId) return;
		dragRef.current = null;

		if (!drag.moved) {
			setDragIndex(null);
			return;
		}

		// Releasing over an item also raises a click; it must not undo where the pill went. A fresh
		// press clears the flag, and the timer catches the click if the release spawned none.
		suppressClick.current = true;
		window.setTimeout(() => {
			suppressClick.current = false;
		}, 500);

		const index = drag.index;
		const epoch = dragEpoch.current;
		const item = drag.items[index];
		if (reduced) {
			finishPillDrag(index, epoch);
			return;
		}
		const snapX = animate(dragX, item.left, SLIDER_SPRING);
		const snapWidth = animate(dragWidth, item.width, SLIDER_SPRING);
		const snapTop = animate(dragTop, item.top, SLIDER_SPRING);
		const snapHeight = animate(dragHeight, item.height, SLIDER_SPRING);
		settleRef.current = () => {
			snapX.stop();
			snapWidth.stop();
			snapTop.stop();
			snapHeight.stop();
		};
		void Promise.all([snapX, snapWidth, snapTop, snapHeight]).then(() => {
			settleRef.current = null;
			finishPillDrag(index, epoch);
		});
	};

	const cancelPillDrag = useCallback((pointerId?: number) => {
		const drag = dragRef.current;
		// A capture lost after a release arrives once the pill is already snapping; leave it be.
		if (pointerId !== undefined && (!drag || drag.pointerId !== pointerId)) return;
		dragRef.current = null;
		settleRef.current?.();
		settleRef.current = null;
		dragEpoch.current += 1;
		setDragIndex(null);
	}, []);

	// The capsule is gone at the top of the page; a held pill goes back to its item with it.
	useEffect(() => {
		if (!barActive) cancelPillDrag();
	}, [barActive, cancelPillDrag]);

	// A drag's item boxes belong to the layout it began in, and a pointer lost to another window
	// never sends its release.
	useEffect(() => {
		const cancel = () => cancelPillDrag();
		window.addEventListener('resize', cancel);
		window.addEventListener('blur', cancel);
		return () => {
			window.removeEventListener('resize', cancel);
			window.removeEventListener('blur', cancel);
		};
	}, [cancelPillDrag]);

	/** Pointer handlers that make an anchor behave as part of the slider. */
	const handlers = (index: number) => ({
		// Links are natively draggable; a native link drag would cancel the pointer stream.
		draggable: false,
		onPointerDown: (event: ReactPointerEvent<HTMLAnchorElement>) => startPillDrag(event, index),
		onPointerMove: movePillDrag,
		onPointerUp: endPillDrag,
		onPointerCancel: (event: ReactPointerEvent<HTMLAnchorElement>) =>
			cancelPillDrag(event.pointerId),
		onLostPointerCapture: (event: ReactPointerEvent<HTMLAnchorElement>) =>
			cancelPillDrag(event.pointerId)
	});

	return {
		navRef,
		listRef,
		itemRefs,
		joinRef,
		dragIndex,
		dragX,
		dragWidth,
		dragTop,
		dragHeight,
		dragScale,
		suppressClick,
		cancelPillDrag,
		handlers
	};
}