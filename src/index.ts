import { readFile } from "node:fs/promises";

import {
	IncludesFilter,
	IncludesFilterClean,
	IncludesFilterSmudge,
	IncludesFilterSmudgeOptions,
} from "./lib/transforms";

export { ErrorHandling, IncludesFilterSmudgeOptions } from "./lib/transforms";

async function applyFilter(
	filter: IncludesFilter,
	input: string
): Promise<string> {
	filter.setEncoding("utf8");
	filter.end(input);
	let output = "";
	for await (const chunk of filter) {
		output += chunk;
	}
	return output;
}

export async function clean(input: string): Promise<string> {
	return applyFilter(new IncludesFilterClean(), input);
}

export async function smudge(
	input: string,
	options?: IncludesFilterSmudgeOptions
): Promise<string> {
	return applyFilter(new IncludesFilterSmudge(options), input);
}

/** Return the cleaned text without modifying the source file. */
export async function cleanFile(path: string): Promise<string> {
	return clean(await readFile(path, "utf8"));
}

/** Return the expanded text without modifying the source file. */
export async function smudgeFile(
	path: string,
	options?: IncludesFilterSmudgeOptions
): Promise<string> {
	return smudge(await readFile(path, "utf8"), options);
}
