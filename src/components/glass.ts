/** Hairline edge of a glass card at full presence; faint, so the light reads rather than the outline. */
const EDGE_TONE = 0.075;

/** Top rim inside the card, the share of light that gives the plane a face. */
const RIM_TONE = 0.16;

/** Bottom rim, a third of the top one, so the lower edge still has a face to catch light. */
const FOOT_TONE = 0.05;

/** Light a hover adds to the hairline edge. */
const HOVER_EDGE = 0.1;

/** Light a hover adds to the top rim and the foot. */
const HOVER_RIM = 0.28;
const HOVER_FOOT = 0.06;

/** Even halo around the card, so it leaves the backdrop on every side instead of only below. */
const HALO_SHADE = '0 0 44px -10px';

/** Close shade hugging the lower edge, in pixels and alpha. */
const NEAR_SHADE = '0 12px 22px -14px';

/** Far shade under the card, in pixels and alpha. */
const FAR_SHADE = '0 40px 54px -22px';

/** Edge colour of a glass card at `presence`, brightened by `lift` on hover. */
export function glassEdge(presence: number, lift = 0) {
	return `rgba(255, 255, 255, ${((EDGE_TONE + HOVER_EDGE * lift) * presence).toFixed(4)})`;
}

/** Depth of a glass card at `presence`: a lit top rim and a fainter one along the foot, an even halo
 * that keeps the card clear of the backdrop, then a close shade and a far one below. `lift` throws
 * light into the rims and lets a little of it bleed inwards off the edges. */
export function glassShade(presence: number, lift = 0) {
	return [
		`inset 0 1px 0 0 rgba(255, 255, 255, ${((RIM_TONE + HOVER_RIM * lift) * presence).toFixed(4)})`,
		`inset 0 -1px 0 0 rgba(255, 255, 255, ${((FOOT_TONE + HOVER_FOOT * lift) * presence).toFixed(4)})`,
		`inset 0 0 44px -16px rgba(255, 255, 255, ${(0.24 * lift * presence).toFixed(4)})`,
		`${HALO_SHADE} rgba(255, 255, 255, ${((0.06 + 0.1 * lift) * presence).toFixed(4)})`,
		`${NEAR_SHADE} rgba(0, 0, 0, ${(0.3 * presence).toFixed(4)})`,
		`${FAR_SHADE} rgba(0, 0, 0, ${(0.5 * presence).toFixed(4)})`
	].join(', ');
}