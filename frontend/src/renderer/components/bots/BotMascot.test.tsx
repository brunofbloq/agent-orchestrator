import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BotMascot } from "./BotMascot";

describe("BotMascot", () => {
	it("draws the Conductor in the bot's colour by default", () => {
		const { container } = render(<BotMascot color="violet" />);
		const svg = container.querySelector("svg")!;
		expect(svg).toHaveAttribute("data-bot-character", "conductor");
		expect(svg).toHaveAttribute("aria-hidden", "true");
		expect(svg.style.getPropertyValue("--B")).toBe("var(--account-color-violet)");
		expect(container.querySelector('[data-part="body"]')).toHaveAttribute("fill", "var(--B)");
		expect(container.querySelector('[data-part="body"]')!.getAttribute("d")).toMatch(/^M[\d. -]+ L/);
	});

	it("reads the character from the look token, and an override wins", () => {
		const { container, rerender } = render(<BotMascot color="teal.tuner" />);
		const svg = container.querySelector("svg")!;
		expect(svg).toHaveAttribute("data-bot-character", "tuner");
		expect(svg).toHaveAttribute("data-bot-color", "teal");
		expect(svg.style.getPropertyValue("--B")).toBe("var(--account-color-teal)");
		const tuner = svg.innerHTML;
		rerender(<BotMascot color="teal.tuner" character="crash" />);
		expect(svg).toHaveAttribute("data-bot-character", "crash");
		expect(svg.innerHTML).not.toBe(tuner);
	});

	it("leaves the instrument out and takes a size and name", () => {
		const { container: withInstrument } = render(<BotMascot color="teal.pianist" />);
		const { container } = render(<BotMascot color="teal.pianist" baton={false} size="xl" label="Bot 1" />);
		// Without the keyboard, only the two hands are left.
		expect(container.querySelectorAll('[data-part="item"]')).toHaveLength(2);
		expect(withInstrument.querySelectorAll('[data-part="item"]')).toHaveLength(3);
		expect(screen.getByRole("img", { name: "Bot 1" })).toHaveClass("size-24");
	});

	it("stands every character on its feet with its eyes open", () => {
		const { container } = render(<BotMascot color="red.singer" />);
		expect(container.querySelectorAll('[data-part="feet"] rect')).toHaveLength(2);
		for (const eye of container.querySelectorAll<SVGRectElement>('[data-part="eye"]')) {
			expect(eye.style.display).toBe("");
			expect(Number(eye.getAttribute("height"))).toBe(14);
		}
	});
});
