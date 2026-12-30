import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import { readLinks, transcribe } from './transcribe';

export class PodcastTranscriber implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Podcast & Audio Transcriber',
		name: 'podcastTranscriber',
		icon: {
			light: 'file:../../icons/transcriber.svg',
			dark: 'file:../../icons/transcriber.dark.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ($parameter["speakers"] ? " with speakers" : "")}}',
		description:
			'Turn podcast feeds, audio and video links into text, with speaker labels and SRT or VTT subtitles. Runs on Apify.',
		defaults: { name: 'Podcast & Audio Transcriber' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [{ name: 'podcastTranscriberApifyApi', required: true }],
		properties: [
			{
				displayName:
					'Paid per minute of recording through your Apify account. Works with 25 European languages, detected automatically. YouTube, TikTok and Spotify links do not work.',
				name: 'notice',
				type: 'notice',
				default: '',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				default: 'podcast',
				options: [
					{
						name: 'Transcribe Podcast',
						value: 'podcast',
						action: 'Transcribe podcast episodes',
						description: 'Transcribe the newest episodes of a podcast feed or show',
					},
					{
						name: 'Transcribe Recording',
						value: 'recording',
						action: 'Transcribe audio or video files',
						description: 'Transcribe audio or video files from their links',
					},
				],
			},
			{
				displayName: 'Podcast Links',
				name: 'links',
				type: 'string',
				typeOptions: { rows: 2 },
				default: '',
				required: true,
				displayOptions: { show: { operation: ['podcast'] } },
				placeholder: 'e.g. https://example.com/podcast/feed.xml',
				description:
					'Links to podcast RSS feeds or Apple Podcasts shows. Put each link on its own line.',
			},
			{
				displayName: 'File Links',
				name: 'links',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				required: true,
				displayOptions: { show: { operation: ['recording'] } },
				placeholder: 'e.g. https://example.com/interview.mp3',
				description:
					'Links to audio or video files, such as MP3, WAV, M4A or MP4, or to shared Google Drive or Dropbox files. Put each link on its own line.',
			},
			{
				displayName: 'Episodes per Podcast',
				name: 'episodes',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 1,
				required: true,
				displayOptions: { show: { operation: ['podcast'] } },
				description: 'How many of the newest episodes of each podcast to transcribe',
			},
			{
				displayName: 'Label Speakers',
				name: 'speakers',
				type: 'boolean',
				default: false,
				required: true,
				description:
					'Whether to mark who says what as Speaker 1, Speaker 2 and so on. Costs extra per minute. For recordings up to 90 minutes.',
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				options: [
					{
						displayName: 'Add Word Timestamps',
						name: 'words',
						type: 'boolean',
						default: false,
						description: 'Whether to add the start and end time of every word',
					},
					{
						displayName: 'Include Timed Segments',
						name: 'segments',
						type: 'boolean',
						default: false,
						description:
							'Whether to add subtitle-sized pieces of text with their start and end in seconds',
					},
					{
						displayName: 'Maximum Cost per Item (USD)',
						name: 'maxCost',
						type: 'number',
						typeOptions: { minValue: 0, numberPrecision: 2 },
						default: 1,
						description:
							'Stop before the recording that would pass this amount. Use 0 for no limit.',
					},
					{
						displayName: 'Number of Speakers',
						name: 'speakerCount',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 20 },
						default: 2,
						description: 'Only used with speaker labels. A correct number gives better labels.',
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const output: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const urls = readLinks(this.getNodeParameter('links', i));
				if (!urls.length) {
					throw new NodeOperationError(this.getNode(), 'Add at least one link', { itemIndex: i });
				}
				const options = this.getNodeParameter('options', i, {}) as IDataObject;
				const speakers = this.getNodeParameter('speakers', i) as boolean;
				const input: IDataObject = {
					urls,
					episodes: this.getNodeParameter('episodes', i, 1) as number,
					speakers,
					words: options.words === true,
				};
				if (speakers && options.speakerCount) input.speakerCount = options.speakerCount;

				const rows = await transcribe.call(this, i, input, Number(options.maxCost ?? 0));
				for (const row of rows) {
					// Long lists of times slow down the editor and AI agents, so they are only added on request.
					if (!options.segments) delete row.segments;
					if (!options.words) delete row.words;
					output.push({ json: row, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					output.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				if (error instanceof NodeOperationError) {
					throw new NodeOperationError(this.getNode(), error, { itemIndex: i });
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}
		return [output];
	}
}
