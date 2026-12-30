# n8n-nodes-podcast-transcriber

An n8n community node that turns podcast feeds, audio files and video files into text, with optional speaker labels and links to TXT, SRT and VTT files.

It runs the [Audio and Video to Text](https://apify.com/gibbsindustries/audio-video-to-text) tool on [Apify](https://apify.com). This node is made by the publisher of that tool. It is not an official Apify or n8n product.

## Installation

Follow the [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) and enter `n8n-nodes-podcast-transcriber`.

## Credentials

1. Create an Apify account.
2. In the Apify Console, open **Settings > API & Integrations** and copy your API token.
3. In n8n, create a **Podcast Transcriber Apify API** credential and paste the token.

## Operations

- **Transcribe Podcast:** the newest episodes of an RSS feed or an Apple Podcasts show.
- **Transcribe Recording:** links to MP3, WAV, M4A, FLAC, OGG, MP4, MOV, WebM and most other formats, and shared Google Drive or Dropbox files.

Each recording becomes one item with `title`, `status`, `text`, `minutes`, `txtUrl`, `srtUrl` and `vttUrl`. The `status` is `done`, `no-speech` or `failed`, and a failed recording has the reason in `error`.

**Options:** word timestamps, timed segments, number of speakers, and the most that one input item may cost.

The node can also be used as a tool by an AI agent.

## Cost

Apify charges your account per minute of recording. This is $0.005 per minute, and speaker labels add up to $0.005 per minute. Failed recordings and recordings without speech are free, apart from a start fee of a small fraction of a cent for each run. See the [current prices](https://apify.com/gibbsindustries/audio-video-to-text/pricing).

## Good to know

- Allow about one minute of waiting for every four minutes of audio, or every two minutes with speaker labels. Raise the workflow timeout for long episodes.
- 25 European languages, including English, Spanish, French, German and Italian, are detected automatically. Other languages give wrong text.
- YouTube, TikTok, Instagram and Spotify links do not work.
- The links you enter are sent to Apify, where the transcripts are stored under your own account.
- Only transcribe recordings that you have the right to use.

## Guide

[How to add transcripts to every episode of your podcast](https://github.com/GibbsIndustries/n8n-nodes-podcast-transcriber/blob/main/docs/how-to-add-podcast-transcripts.md)

## Workflow templates

Import these files in n8n. They use HTTP Request nodes, so they also work without this package.

- [Email alerts when podcasts mention your brand](templates/podcast-mention-alerts.json)
- [Supplier sheet updates to resized product images and a fix list](templates/supplier-sheet-images.json)

## Compatibility

Tested with n8n 1.123.112.

## License

[MIT](LICENSE.md)
