const { Plugin, Modal } = require("obsidian");

const DAILY_NOTE_RE = /^Daily Notes\/(\d{4}-\d{2}-\d{2})\.md$/;

function toDateString(ts) {
	const d = new Date(ts);
	return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getCreationDate(app, file) {
	const cache = app.metadataCache.getFileCache(file);
	if (cache && cache.frontmatter && cache.frontmatter.created) {
		const parsed = new Date(cache.frontmatter.created);
		if (!isNaN(parsed)) return toDateString(parsed);
	}
	return toDateString(file.stat.ctime);
}

function categorize(file) {
	if (file.path.startsWith("Daily Notes/")) return "notes";
	if (file.path.startsWith("Excalidraw/")) return "whiteboards";
	if (file.path.startsWith("Templates/")) return null;
	if (file.path.startsWith(".obsidian/")) return null;
	return "notes";
}

const SECTIONS = [
	{ key: "notes", heading: "Notes" },
	{ key: "whiteboards", heading: "Whiteboards" },
];

class ThisDayModal extends Modal {
	constructor(app, targetDate, groups) {
		super(app);
		this.targetDate = targetDate;
		this.groups = groups;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl("h2", { text: `This Day: ${this.targetDate}` });

		const hasAny = SECTIONS.some((s) => this.groups[s.key].length > 0);
		if (!hasAny) {
			contentEl.createEl("p", { text: "No notes found for this day." });
			return;
		}

		for (const section of SECTIONS) {
			const files = this.groups[section.key];
			if (files.length === 0) continue;

			contentEl.createEl("h3", { text: section.heading });
			const list = contentEl.createEl("ul");
			for (const file of files) {
				const li = list.createEl("li");
				const link = li.createEl("a", {
					text: file.basename,
					href: "#",
				});
				link.addEventListener("click", (e) => {
					e.preventDefault();
					this.close();
					this.app.workspace.openLinkText(file.path, "", false);
				});
			}
		}
	}

	onClose() {
		this.contentEl.empty();
	}
}

class ThisDayPlugin extends Plugin {
	async onload() {
		this.addCommand({
			id: "show",
			name: "This Day",
			callback: () => this.showThisDay(),
		});
	}

	showThisDay() {
		const activeFile = this.app.workspace.getActiveFile();
		if (!activeFile) return;

		let targetDate;
		const dailyMatch = activeFile.path.match(DAILY_NOTE_RE);
		if (dailyMatch) {
			targetDate = dailyMatch[1];
		} else {
			targetDate = getCreationDate(this.app, activeFile);
		}

		const groups = { notes: [], whiteboards: [] };

		for (const f of this.app.vault.getMarkdownFiles()) {
			if (f.path === activeFile.path) continue;
			const cat = categorize(f);
			if (!cat) continue;
			if (getCreationDate(this.app, f) === targetDate) {
				groups[cat].push(f);
			}
		}

		new ThisDayModal(this.app, targetDate, groups).open();
	}
}

module.exports = ThisDayPlugin;
