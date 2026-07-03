import { ExportType } from './common';

export enum AutoExportInterval {
	Hours6 = 6,
	Hours24 = 24,
	Hours168 = 168,
	Hours720 = 720,
};

export interface AutoExportConfig {
	enabled: boolean;
	path: string;
	format: ExportType;
	intervalHours: AutoExportInterval;
	allSpaces: boolean;
	zip: boolean;
	nested: boolean;
	files: boolean;
	archived: boolean;
	json: boolean;
	lastExportAt: number;
};
