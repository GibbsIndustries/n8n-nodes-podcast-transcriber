# How to add transcripts to every episode of your podcast

*GibbsIndustries makes the transcription tool used in step 2, so treat that part as a maker's recommendation. Free alternatives are listed. This guide was written with the help of AI, and the file examples were checked by running them.*

You need three things: a transcript file for each episode, a public web address for that file, and one line in your RSS feed.

## 1. Check whether you need to do anything

Apple Podcasts [makes transcripts automatically](https://podcasters.apple.com/support/5316-transcripts-on-apple-podcasts) unless you provide your own. Spotify also makes them [for some shows](https://support.spotify.com/us/podcasters/article/transcripts/).

Making your own is worth the work if you want to:

- correct names and jargon,
- show who is speaking,
- put the text on your own website, or
- reach other podcast apps that read transcripts from your feed.

## 2. Make a VTT file for each episode

VTT is the best single format: Apple accepts it, browsers can display it, and it can hold speaker names. SRT also works.

**Free ways**

- Your podcast host may already make transcripts. Look there first.
- [whisper.cpp](https://github.com/ggml-org/whisper.cpp) is free and runs on your own computer. It uses the command line and writes VTT and SRT files.

**Without installing anything**

[Audio and Video to Text](https://apify.com/gibbsindustries/audio-video-to-text) reads your feed directly. It costs $0.005 per minute, so $0.15 for a 30-minute episode, and the monthly credit on Apify's free plan covers roughly 16 hours.

1. Paste your RSS feed or Apple Podcasts link.
2. Set **Episodes per podcast** to the number of recent episodes you want.
3. Turn on **Label speakers** if you want names. It costs up to $0.005 more per minute and works on recordings up to 90 minutes.
4. Run it and download the VTT file for each episode.

It handles 25 European languages, including English, Spanish, French and German. It does not handle others.

## 3. Correct the text

Every automatic transcript has mistakes, mostly in names. Apple says it won't display a transcript you provide if it has spelling errors or doesn't cover the full episode, so read it through.

If you labelled speakers, swap the labels for real names. In the file, a change of speaker looks like this:

```
00:00:05.000 --> 00:00:08.000
Speaker 2: Thanks for having me.
```

The standard way to write a name in VTT is:

```
00:00:05.000 --> 00:00:08.000
<v Ben>Thanks for having me.
```

Find and replace does the job: replace `Speaker 2: ` with `<v Ben>`, and do the same for each speaker. Do this in the VTT file only, not in SRT.

## 4. Add the transcript to your feed

**If your host has a transcript field,** upload the file there. The host adds the line to your feed for you.

**If you manage your own feed,** put the file on your website and add this line inside the episode's `<item>`:

```xml
<podcast:transcript url="https://example.com/episode1.vtt" type="text/vtt" />
```

For an SRT file, use `type="application/x-subrip"`. The `<rss>` line at the top of the feed must also declare the namespace:

```xml
xmlns:podcast="https://podcastindex.org/namespace/1.0"
```

Host the file yourself. Do not link to a transcription tool's download address, because those files are usually deleted after a while. Web players also need your server to send [CORS headers](https://developer.mozilla.org/docs/Web/HTTP/Guides/CORS).

## 5. Tell the apps to use it

- **Apple Podcasts:** in Apple Podcasts Connect, open your show's Availability tab and choose to display the transcripts you provide. Apple takes them in 11 languages, including English.
- **Spotify:** upload the VTT or SRT file (up to 5 MB) in Spotify for Creators. This isn't available to every show or host.
- **Other apps:** the [Podcast Index app list](https://podcastindex.org/apps) shows which ones support transcripts.

## 6. Keep it going

For new episodes, repeat steps 2 to 4. In Audio and Video to Text you can turn on **Only new episodes** and add a weekly schedule, so each episode is transcribed and charged once.

## Sources

[Apple: transcripts](https://podcasters.apple.com/support/5316-transcripts-on-apple-podcasts) · [Spotify: transcripts](https://support.spotify.com/us/podcasters/article/transcripts/) · [The podcast:transcript tag](https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/tags/transcript.md) · [Transcript file formats](https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/examples/transcripts/transcripts.md)
