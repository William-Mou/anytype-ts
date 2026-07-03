import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SettingsExportAuto from './auto';

const meta: Meta<typeof SettingsExportAuto> = {
	title: 'Page/Main/Settings/Export/Auto',
	component: SettingsExportAuto,
	tags: ['autodocs'],
	parameters: {
		layout: 'fullscreen',
	},
};

export { meta as default };
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		isPopup: false,
	},
};
