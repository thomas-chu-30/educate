// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import vue from '@astrojs/vue';

// GitHub Pages 會把專案站放在 /educate/ 底下。
const site = 'https://thomas-chu-30.github.io';
const base = '/educate';

export default defineConfig({
	site,
	base,
	integrations: [
		starlight({
			title: '理科複習本',
			description: '把國小到高中的數學、物理、化學難題記下來，回家再練一次。',
			defaultLocale: 'root',
			locales: {
				root: {
					label: '繁體中文',
					lang: 'zh-TW',
				},
			},
			logo: {
				src: './src/assets/logo.svg',
			},
			customCss: ['./src/styles/custom.css'],
			social: [
				{
					icon: 'github',
					label: 'GitHub',
					href: 'https://github.com/thomas-chu-30/educate',
				},
			],
			editLink: {
				baseUrl: 'https://github.com/thomas-chu-30/educate/edit/main/',
			},
			lastUpdated: true,
			pagination: false,
			sidebar: [
				{ label: '怎麼用這本筆記', slug: 'how-to-use' },
				{
					label: '數學',
					items: [
						{ slug: 'math' },
						{
							label: '國小',
							items: [
								{ slug: 'math/elementary' },
								{
									label: '時間與時鐘',
									items: [
										{ slug: 'math/elementary/time' },
										{ slug: 'math/elementary/time/clock-basics' },
										{ slug: 'math/elementary/time/after-duration' },
										{ slug: 'math/elementary/time/practice' },
									],
								},
							],
						},
						{ slug: 'math/junior' },
						{ slug: 'math/senior' },
					],
				},
				{
					label: '物理',
					items: [{ slug: 'physics' }],
				},
				{
					label: '化學',
					items: [{ slug: 'chemistry' }],
				},
			],
		}),
		vue(),
	],
});
