import React, { forwardRef, useState } from 'react';
import { Title, Label, Button, Switch, Select } from 'Component';
import * as I from 'Interface';
import { getAutoExportService } from 'Lib/service/autoExport';

const autoExport = getAutoExportService();

const intervalOptions = [
	{ id: I.AutoExportInterval.Hours6, name: translate('popupSettingsExportAutoInterval6h') },
	{ id: I.AutoExportInterval.Hours24, name: translate('popupSettingsExportAutoInterval24h') },
	{ id: I.AutoExportInterval.Hours168, name: translate('popupSettingsExportAutoInterval168h') },
	{ id: I.AutoExportInterval.Hours720, name: translate('popupSettingsExportAutoInterval720h') },
];

const formatOptions = [
	{ id: I.ExportType.Markdown, name: 'Markdown' },
	{ id: I.ExportType.Protobuf, name: 'Any-Block' },
];

const PageMainSettingsExportAuto = forwardRef<I.PageRef, I.PageSettingsComponent>((props, ref) => {

	const [ data, setData ] = useState<I.AutoExportConfig>(autoExport.getConfig());
	const [ isExporting, setIsExporting ] = useState(false);

	const save = (newData: Partial<I.AutoExportConfig>) => {
		const next = autoExport.setConfig(newData);
		setData(next);
	};

	const onPathClick = () => {
		Action.openDirectoryDialog({ buttonLabel: translate('commonSelect') }, paths => {
			if (paths?.length) {
				save({ path: paths[0] });
			};
		});
	};

	const onExportNow = () => {
		if (isExporting || !data.path) {
			return;
		};

		setIsExporting(true);
		autoExport.run().finally(() => setIsExporting(false));
	};

	const lastExportLabel = data.lastExportAt
		? `${U.Date.dateWithFormat(I.DateFormat.Long, data.lastExportAt / 1000)} ${U.Date.timeWithFormat(S.Common.timeFormat, data.lastExportAt / 1000, true)}`
		: translate('popupSettingsExportAutoNever');

	const items = [
		{ id: 'zip', name: translate('popupExportZipArchive') },
		{ id: 'nested', name: translate('popupExportIncludeLinkedObjects') },
		{ id: 'files', name: translate('popupExportIncludeFiles') },
		{ id: 'archived', name: translate('popupExportIncludeArchivedObjects') },
	];

	return (
		<>
			<Title text={translate('popupSettingsExportAutoTitle')} />

			<div className="labels">
				<Label text={translate('popupSettingsExportAutoText')} />
			</div>

			<div className="actionItems">
				<div className="item">
					<Label text={translate('popupSettingsExportAutoEnabled')} />
					<Switch
						className="big"
						value={data.enabled}
						onChange={(e: any, v: boolean) => save({ enabled: v })}
					/>
				</div>

				<div className="item" onClick={onPathClick}>
					<Label text={translate('popupSettingsExportAutoPath')} />
					<Label className="small" text={data.path ? U.String.shorten(data.path, 32) : translate('popupSettingsExportAutoPathEmpty')} />
				</div>

				<div className="item">
					<Label text={translate('popupSettingsExportAutoInterval')} />
					<Select
						id="auto-export-interval"
						value={data.intervalHours}
						options={intervalOptions}
						onChange={(v: I.AutoExportInterval) => save({ intervalHours: Number(v) as I.AutoExportInterval })}
					/>
				</div>

				<div className="item">
					<Label text={translate('popupExportFormat')} />
					<Select
						id="auto-export-format"
						value={data.format}
						options={formatOptions}
						onChange={(v: I.ExportType) => save({ format: Number(v) as I.ExportType })}
					/>
				</div>

				<div className="item">
					<Label text={translate('popupSettingsExportAutoAllSpaces')} />
					<Switch
						className="big"
						value={data.allSpaces}
						onChange={(e: any, v: boolean) => save({ allSpaces: v })}
					/>
				</div>

				{items.map((item: any) => (
					<div key={item.id} className="item">
						<Label text={item.name} />
						<Switch
							className="big"
							value={data[item.id]}
							onChange={(e: any, v: boolean) => save({ [item.id]: v })}
						/>
					</div>
				))}

				<div className="item">
					<Label text={translate('popupSettingsExportAutoLastExport')} />
					<Label className="small" text={lastExportLabel} />
				</div>
			</div>

			<div className="buttons">
				<Button
					text={translate('popupSettingsExportAutoRunNow')}
					size={36}
					disabled={!data.path || isExporting}
					onClick={onExportNow}
				/>
			</div>
		</>
	);

});

export default PageMainSettingsExportAuto;
