import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BotMascot } from "./BotMascot";
import { WorkingMascot } from "./useMascotPose";

describe("a mascot that moves", () => {
	const originalMatchMedia = window.matchMedia;
	let reduced = false;
	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(0);
		reduced = false;
		window.matchMedia = vi.fn(() => ({ matches: reduced, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
		// jsdom lays nothing out; a mascot is 20px in a chat and in the sidebar.
		vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, right: 20, bottom: 20, width: 20, height: 20, x: 0, y: 0, toJSON() {} });
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
		window.matchMedia = originalMatchMedia;
	});

	const working = (state: "working" | "paused" = "working") => (
		<WorkingMascot.Provider value={state}>
			<BotMascot color="violet.drummer" />
		</WorkingMascot.Provider>
	);
	const drawing = (view: { container: HTMLElement }) => view.container.querySelector("svg")!.innerHTML;

	it("mounts mid-loop where it would be, not from the start, so a switch, reload or second pane does not replay it", () => {
		const resting = drawing(render(<BotMascot color="violet.drummer" size="sm" />));
		// Well into the loop: playing its instrument, not at rest.
		vi.setSystemTime(2010);
		const first = render(working());
		const second = render(working());
		expect(drawing(first)).not.toBe(resting);
		expect(drawing(second)).toBe(drawing(first));
	});

	it("keeps moving while it works", () => {
		const view = render(working());
		const before = drawing(view);
		act(() => void vi.advanceTimersByTime(2000));
		expect(drawing(view)).not.toBe(before);
	});

	it("rests while paused, under reduced motion, and when it is a small face outside the sidebar", () => {
		const resting = drawing(render(<BotMascot color="violet.drummer" size="sm" />));
		vi.setSystemTime(2010);
		expect(drawing(render(working("paused")))).toBe(resting);
		expect(drawing(render(<BotMascot color="violet.drummer" />))).toBe(resting);
		reduced = true;
		expect(drawing(render(working()))).toBe(resting);
	});

	it("blinks in the sidebar, then holds still until the next blink", () => {
		const view = render(<BotMascot sidebar color="violet" size="xs" />);
		const eye = () => Number(view.container.querySelector('[data-part="eye"]')!.getAttribute("height"));
		expect(eye()).toBe(14);
		act(() => void vi.advanceTimersByTime(600));
		expect(eye()).toBeLessThan(2);
		act(() => void vi.advanceTimersByTime(600));
		expect(eye()).toBe(14);
		// Nothing is scheduled but the wake for the next blink.
		expect(vi.getTimerCount()).toBe(1);
	});

	it("hops when its sidebar row is clicked", () => {
		const view = render(
			<button type="button">
				<BotMascot sidebar color="violet" size="xs" />
			</button>,
		);
		act(() => void vi.advanceTimersByTime(1200));
		const rig = view.container.querySelector('[data-part="rig"]')!;
		const standing = rig.getAttribute("transform");
		act(() => {
			view.container.querySelector("button")!.click();
			vi.advanceTimersByTime(250);
		});
		expect(rig.getAttribute("transform")).not.toBe(standing);
	});

	it("hops when its choice is hovered and plays its instrument when picked", () => {
		const view = render(
			<button type="button">
				<BotMascot choice color="violet.drummer" className="h-6 w-7" />
			</button>,
		);
		act(() => void vi.advanceTimersByTime(1200));
		const rig = view.container.querySelector('[data-part="rig"]')!;
		const hands = () => [...view.container.querySelectorAll('[data-part="item"]')].map((item) => item.getAttribute("transform")).join();
		const standing = rig.getAttribute("transform");
		const resting = hands();
		act(() => {
			fireEvent.pointerEnter(view.container.querySelector("button")!);
			vi.advanceTimersByTime(250);
		});
		expect(rig.getAttribute("transform")).not.toBe(standing);
		expect(hands()).toBe(resting);
		act(() => {
			view.container.querySelector("button")!.click();
			vi.advanceTimersByTime(900);
		});
		expect(hands()).not.toBe(resting);
		// The one play ends and it stands by again, with only the next blink scheduled.
		act(() => void vi.advanceTimersByTime(4000));
		expect(hands()).toBe(resting);
	});

	it("a lively preview does one thing, stands by, then does another", () => {
		vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, right: 96, bottom: 96, width: 96, height: 96, x: 0, y: 0, toJSON() {} });
		const view = render(<BotMascot lively color="violet" className="h-24 w-28" />);
		const hands = () => [...view.container.querySelectorAll('[data-part="item"]')].map((item) => item.getAttribute("transform")).join();
		const resting = hands();
		// Playing its instrument, 3 s in.
		act(() => void vi.advanceTimersByTime(3000));
		expect(hands()).not.toBe(resting);
		// Standing by between two moves, 6.5 s in.
		act(() => void vi.advanceTimersByTime(3500));
		expect(hands()).toBe(resting);
	});
});
