import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PodcastTranscriberApifyApi implements ICredentialType {
	name = 'podcastTranscriberApifyApi';

	displayName = 'Podcast Transcriber Apify API';

	icon: Icon = {
		light: 'file:../icons/transcriber.svg',
		dark: 'file:../icons/transcriber.dark.svg',
	};

	documentationUrl = 'https://docs.apify.com/platform/integrations/api#api-token';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your API token, from Settings > API &amp; Integrations in the Apify Console',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};

	test: ICredentialTestRequest = {
		request: { baseURL: 'https://api.apify.com', url: '/v2/users/me' },
	};
}
