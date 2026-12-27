import { readFile } from "node:fs/promises";

import { expect } from "chai";

import { ErrorHandling, clean, cleanFile, smudge, smudgeFile } from ".";

describe("Programmatic API", () => {
	const open = '## <include file="test/data/deep/deeper/deep5.ignore">\n';
	const close = "## </include>\n";

	it("replaces stale contents and cleans the expanded string", async () => {
		const expanded = await smudge(open + "old\n" + close);
		expect(expanded).to.equal(
			open + "# 5th file in a different tree.\n" + close
		);
		expect(await clean(expanded)).to.equal(open + close);
	});

	it("handles empty and Unicode strings", async () => {
		expect(await clean("")).to.equal("");
		expect(await smudge("# café\n")).to.equal("# café\n");
	});

	it("returns transformed text without changing the file", async () => {
		const path = "test/data/embed.ignore";
		const original = await readFile(path, "utf8");
		expect(await cleanFile(path)).to.equal(await clean(original));
		expect(await smudgeFile(path)).to.equal(await smudge(original));
		expect(await readFile(path, "utf8")).to.equal(original);
	});

	it("embeds errors by default and can reject instead", async () => {
		const input = '## <include unreal="unknown">\n' + close;
		expect(await smudge(input)).to.contain("### Error fetching source:");
		await expect(
			smudge(input, { errorHandling: ErrorHandling.throwImmediate })
		).to.be.rejectedWith("Unrecognized attribute");
	});
});
