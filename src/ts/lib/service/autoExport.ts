import * as I from 'Interface';
import Storage from 'Lib/storage';
import Action from 'Lib/action';

const STORAGE_KEY = 'autoExport';
const CHECK_INTERVAL_MS = 5 * 60 * 1000;

const DEFAULT_CONFIG: I.AutoExportConfig = {
	enabled: false,
	path: '',
	format: I.ExportType.Markdown,
	intervalHours: I.AutoExportInterval.Hours24,
	allSpaces: true,
	zip: true,
	nested: false,
	files: false,
	archived: false,
	json: true,
	lastExportAt: 0,
};

class AutoExportService {

	private timer = 0;
	private isRunning = false;

	getConfig (): I.AutoExportConfig {
		return { ...DEFAULT_CONFIG, ...Storage.get(STORAGE_KEY) };
	};

	setConfig (config: Partial<I.AutoExportConfig>): I.AutoExportConfig {
		const next = { ...this.getConfig(), ...config };

		Storage.set(STORAGE_KEY, next);
		this.restart();

		return next;
	};

	start (): void {
		this.stop();
		this.timer = window.setInterval(() => this.tick(), CHECK_INTERVAL_MS);
		window.setTimeout(() => this.tick(), J.Constant.delay.route);
	};

	stop (): void {
		if (this.timer) {
			window.clearInterval(this.timer);
			this.timer = 0;
		};
	};

	restart (): void {
		const { enabled } = this.getConfig();

		if (enabled) {
			this.start();
		} else {
			this.stop();
		};
	};

	isDue (config: I.AutoExportConfig = this.getConfig()): boolean {
		if (!config.enabled || !config.path) {
			return false;
		};

		if (!config.lastExportAt) {
			return true;
		};

		return (Date.now() - config.lastExportAt) >= (config.intervalHours * 3600000);
	};

	tick (): void {
		if (this.isRunning || !S.Auth.token) {
			return;
		};

		if (!this.isDue()) {
			return;
		};

		this.run();
	};

	run (): Promise<boolean> {
		const config = this.getConfig();

		if (!config.path || this.isRunning) {
			return Promise.resolve(false);
		};

		this.isRunning = true;

		const spaces = this.getSpaces(config);
		if (!spaces.length) {
			this.isRunning = false;
			Preview.toastShow({ text: translate('popupSettingsExportAutoError') });
			return Promise.resolve(false);
		};

		const stamp = this.getTimestamp();
		const basePath = U.Common.getElectron().filePath(config.path, `auto-export-${stamp}`);
		const exportParam = {
			zip: config.zip,
			nested: config.nested,
			files: config.files,
			archived: config.archived,
			json: config.json,
			route: analytics.route.settings,
		};

		return spaces.reduce((promise, space) => {
			return promise.then(success => {
				const spacePath = U.Common.getElectron().filePath(basePath, this.getSpaceDirName(space));

				return new Promise<boolean>(resolve => {
					Action.exportToPath(space.id, [], config.format, exportParam, spacePath, false, (message: any) => {
						resolve(success && !message.error.code);
					});
				});
			});
		}, Promise.resolve(true)).then(success => {
			this.isRunning = false;

			if (success) {
				this.setConfig({ lastExportAt: Date.now() });
				Preview.toastShow({ text: translate('popupSettingsExportAutoSuccess') });
			} else {
				Preview.toastShow({ text: translate('popupSettingsExportAutoError') });
			};

			return success;
		}).catch(() => {
			this.isRunning = false;
			Preview.toastShow({ text: translate('popupSettingsExportAutoError') });
			return false;
		});
	};

	private getSpaces (config: I.AutoExportConfig): { id: string; name: string }[] {
		if (config.allSpaces) {
			return U.Space.getList().map(it => ({
				id: it.targetSpaceId,
				name: String(it.name || it.targetSpaceId),
			}));
		};

		const space = U.Space.getSpaceview();
		if (!space || !S.Common.space) {
			return [];
		};

		return [{ id: S.Common.space, name: String(space.name || S.Common.space) }];
	};

	private getSpaceDirName (space: { id: string; name: string }): string {
		const safe = String(space.name || space.id).replace(/[/\\?%*:|"<>]/g, '_').trim();
		return safe || space.id;
	};

	private getTimestamp (): string {
		return new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
	};

};

let instance: AutoExportService | null = null;

export const getAutoExportService = (): AutoExportService => {
	if (!instance) {
		instance = new AutoExportService();
	};
	return instance;
};
