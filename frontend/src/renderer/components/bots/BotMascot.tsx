import type { CSSProperties } from "react";
import { type BotCharacter, botColorVar, parseBotLook } from "../../lib/bot-palette";
import { useMascotPose } from "./useMascotPose";
import { cn } from "../../lib/utils";

export type BotMascotSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASS: Record<BotMascotSize, string> = {
	xs: "size-4",
	sm: "size-5",
	md: "size-8",
	lg: "size-12",
	xl: "size-24",
};

export interface BotMascotProps {
	/** The bot's look token ("blue" or "blue.tuner"), or a bare palette colour. */
	color: string;
	/** Overrides the character in the token, for pickers that preview other characters. */
	character?: BotCharacter;
	/** Draw the character's instrument. On by default; off draws Ruto's plain body. */
	baton?: boolean;
	size?: BotMascotSize;
	sidebar?: boolean;
	working?: boolean;
	/** In a row or cell that picks it: it hops when that is hovered and plays its instrument when picked. */
	choice?: boolean;
	/** A large preview that, left alone, does one thing, stands by, then does another. */
	lively?: boolean;
	className?: string;
	/** An accessible name. Without one the mascot is decorative. */
	label?: string;
}

/**
 * A bot's face: one of the band, a block on springs in the bot's colour. The body's
 * top, side and feet are mixed from that colour, so every palette entry shades alike.
 * Shared by every bot surface (chat header, panel, onboarding, sidebar, board),
 * so a bot looks the same everywhere.
 */
export function BotMascot({
	color,
	character,
	baton = true,
	sidebar = false,
	working = false,
	choice = false,
	lively = false,
	size = "md",
	className,
	label,
}: BotMascotProps) {
	const look = parseBotLook(color);
	const who = character ?? look.character;
	const base = botColorVar(color);
	const shades = {
		"--B": base,
		"--C": `color-mix(in oklch, ${base} 78%, black)`,
		"--D": `color-mix(in oklch, ${base} 62%, black)`,
		"--T": `color-mix(in oklch, ${base} 84%, white)`,
	} as CSSProperties;
	const ref = useMascotPose(who, baton, sidebar ? "sidebar" : choice ? "choice" : undefined, size !== "xs" && size !== "sm", working, lively);
	return (
		<svg
			ref={ref}
			viewBox="4 4 92 92"
			className={cn("inline-block shrink-0 overflow-visible", SIZE_CLASS[size], className)}
			style={shades}
			role={label ? "img" : undefined}
			aria-label={label}
			aria-hidden={label ? undefined : true}
			data-bot-color={look.color}
			data-bot-character={who}
			focusable="false"
		/>
	);
}
