import type { IDataObject, IExecuteFunctions, IHttpRequestOptions, JsonObject } from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

const API = 'https://api.apify.com/v2';
const TOOL = 'gibbsindustries~audio-video-to-text';

interface Run extends IDataObject {
	id: string;
	status: string;
	statusMessage?: string;
	defaultDatasetId: string;
}

async function call<T>(
	this: IExecuteFunctions,
	itemIndex: number,
	options: Omit<IHttpRequestOptions, 'url'> & { path: string },
): Promise<T> {
	const { path, ...rest } = options;
	try {
		return (await this.helpers.httpRequestWithAuthentication.call(this, 'podcastTranscriberApifyApi', {
			...rest,
			url: `${API}${path}`,
			headers: { 'x-apify-integration-platform': 'n8n' },
			json: true,
		})) as T;
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex });
	}
}

/** Links pasted on separate lines, separated by commas or spaces, or given as a list. */
export function readLinks(value: unknown): string[] {
	const parts = Array.isArray(value)
		? value.map(String)
		: String(value ?? '').split(/\s+|,(?=\s*https?:)/i);
	return [...new Set(parts.map((part) => part.trim().replace(/,$/, '')).filter(Boolean))];
}

/** Starts one transcription, waits until it ends and returns one row per recording. */
export async function transcribe(
	this: IExecuteFunctions,
	itemIndex: number,
	input: IDataObject,
	maxCost: number,
): Promise<IDataObject[]> {
	const started = (await call.call(this, itemIndex, {
		method: 'POST',
		path: `/acts/${TOOL}/runs`,
		qs: { waitForFinish: 60, ...(maxCost > 0 && { maxTotalChargeUsd: maxCost }) },
		body: input,
	})) as { data: Run };
	let run = started.data;
	const cancel = this.getExecutionCancelSignal();
	while (['READY', 'RUNNING', 'TIMING-OUT', 'ABORTING'].includes(run.status)) {
		if (cancel?.aborted) {
			// Stop the recording too, so that nothing more is charged.
			await call.call(this, itemIndex, { method: 'POST', path: `/actor-runs/${run.id}/abort` });
			throw new NodeOperationError(this.getNode(), 'The transcription was stopped', { itemIndex });
		}
		// Apify answers when the run ends, or after 60 seconds.
		const next = (await call.call(this, itemIndex, {
			method: 'GET',
			path: `/actor-runs/${run.id}`,
			qs: { waitForFinish: 60 },
		})) as { data: Run };
		run = next.data;
	}
	const rows = (await call.call(this, itemIndex, {
		method: 'GET',
		path: `/datasets/${run.defaultDatasetId}/items`,
	})) as IDataObject[];
	if (run.status !== 'SUCCEEDED' && !rows.length) {
		throw new NodeOperationError(this.getNode(), 'The transcription did not finish', {
			itemIndex,
			description: run.statusMessage ?? `The run on Apify ended as ${run.status}`,
		});
	}
	return rows;
}
