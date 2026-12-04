import fields from './fields';
import { removeNestedUndefinedValues } from './utils';
import type {
  ImageObject,
  MusicSongObject,
  OgObjectInternal,
  TwitterImageObject,
  TwitterPlayerObject,
  VideoObject,
} from './types';

type MediaValues = [string, ...(string | undefined)[]];

const mediaMapperTwitterImage = (item: MediaValues) => ({
  alt: item[3],
  height: item[2],
  url: item[0],
  width: item[1],
});

const mediaMapperTwitterPlayer = (item: MediaValues) => ({
  height: item[2],
  stream: item[3],
  url: item[0],
  width: item[1],
});

const mediaMapperMusicSong = (item: MediaValues) => ({
  disc: item[2],
  track: item[1],
  url: item[0],
});

const mediaMapper = (item: MediaValues) => ({
  height: item[2],
  type: item[3],
  url: item[0],
  width: item[1],
  alt: item[4],
});

const mediaSorter = (
  a: ImageObject | TwitterImageObject | VideoObject | TwitterPlayerObject,
  b: ImageObject | TwitterImageObject | VideoObject | TwitterPlayerObject,
) => {
  if (!(a.url && b.url)) {
    return 0;
  }

  const aRes = /\.(\w{2,5})$/.exec(a.url);
  const aExt = (aRes?.[1].toLowerCase()) ?? null;
  const bRes = /\.(\w{2,5})$/.exec(b.url);
  const bExt = (bRes?.[1].toLowerCase()) ?? null;

  if (aExt === 'gif' && bExt !== 'gif') {
    return -1;
  } if (aExt !== 'gif' && bExt === 'gif') {
    return 1;
  }
  return Math.max(Number(b.width ?? 0), Number(b.height ?? 0))
    - Math.max(Number(a.width ?? 0), Number(a.height ?? 0));
};

const mediaSorterMusicSong = (a: MusicSongObject, b: MusicSongObject) => {
  if (!(a.track && b.track)) {
    return 0;
  } if ((a.disc ?? 0) > (b.disc ?? 0)) {
    return 1;
  } if ((a.disc ?? 0) < (b.disc ?? 0)) {
    return -1;
  }
  return Number(a.track) - Number(b.track);
};

// lodash zip replacement
const zip = <T>(array: T[] | undefined, ...args: (T[] | undefined)[]): [T, ...(T | undefined)[]][] => {
  if (array === undefined) return [];
  return array
    .map((value, idx) => [value, ...args.map((arr) => arr?.[idx])]);
};

/**
 * formats the multiple media values
 *
 * @param {object} ogObject - the current ogObject
 * @param {object} options - options for ogs
 * @return {object} object with ogs results with updated media values
 *
 */
export function mediaSetup(ogObject: OgObjectInternal) {
  // sets ogImage property/width/height/type to empty array if one these exists
  if (
    ogObject.ogImageSecureURL
    ?? ogObject.ogImageURL
    ?? ogObject.ogImageProperty
    ?? ogObject.ogImageWidth
    ?? ogObject.ogImageHeight
    ?? ogObject.ogImageType
    ?? ogObject.ogImageAlt
  ) {
    ogObject.ogImageSecureURL = ogObject.ogImageSecureURL ?? [];
    ogObject.ogImageURL = ogObject.ogImageURL ?? [];
    ogObject.ogImageProperty = ogObject.ogImageProperty ?? [];
    // set ogImageProperty to ogImageSecureURL if it exists
    // eslint-disable-next-line max-len
    ogObject.ogImageProperty = (ogObject.ogImageSecureURL.length !== 0) ? ogObject.ogImageSecureURL : ogObject.ogImageProperty;
    // fall back to ogImageURL if ogImageProperty isn't set
    ogObject.ogImageProperty = (ogObject.ogImageProperty.length !== 0) ? ogObject.ogImageProperty : ogObject.ogImageURL;
    ogObject.ogImageWidth = ogObject.ogImageWidth ?? [];
    ogObject.ogImageHeight = ogObject.ogImageHeight ?? [];
    ogObject.ogImageType = ogObject.ogImageType ?? [];
    ogObject.ogImageAlt = ogObject.ogImageAlt ?? [];
  }

  // format images and limit to 10
  const ogImages: ImageObject[] = zip(
    ogObject.ogImageProperty,
    ogObject.ogImageWidth,
    ogObject.ogImageHeight,
    ogObject.ogImageType,
    ogObject.ogImageAlt,
  )
    .map(mediaMapper)
    .filter((value:ImageObject) => value.url !== undefined && value.url !== '')
    .filter((value:ImageObject, index:number) => index < 10)
    .sort(mediaSorter);

  // sets ogVideo property/width/height/type to empty array if one these exists
  if (
    ogObject.ogVideoSecureURL
    ?? ogObject.ogVideoProperty
    ?? ogObject.ogVideoWidth
    ?? ogObject.ogVideoHeight
    ?? ogObject.ogVideoType
  ) {
    ogObject.ogVideoSecureURL = ogObject.ogVideoSecureURL ?? [];
    ogObject.ogVideoProperty = ogObject.ogVideoProperty ?? [];
    // set ogVideoProperty to ogVideoSecureURL if it exists
    // eslint-disable-next-line max-len
    ogObject.ogVideoProperty = (ogObject.ogVideoSecureURL.length !== 0) ? ogObject.ogVideoSecureURL : ogObject.ogVideoProperty;

    ogObject.ogVideoWidth = ogObject.ogVideoWidth ?? [];
    ogObject.ogVideoHeight = ogObject.ogVideoHeight ?? [];
    ogObject.ogVideoType = ogObject.ogVideoType ?? [];
  }

  // format videos and limit to 10
  const ogVideos: VideoObject[] = zip(
    ogObject.ogVideoProperty,
    ogObject.ogVideoWidth,
    ogObject.ogVideoHeight,
    ogObject.ogVideoType,
  )
    .map(mediaMapper)
    .filter((value:VideoObject) => value.url !== undefined && value.url !== '')
    .filter((value:VideoObject, index:number) => index < 10)
    .sort(mediaSorter);

  // sets twitter image src/property/width/height/alt to empty array if one these exists
  if (
    ogObject.twitterImageSrc
    ?? ogObject.twitterImageProperty
    ?? ogObject.twitterImageWidth
    ?? ogObject.twitterImageHeight
    ?? ogObject.twitterImageAlt
  ) {
    ogObject.twitterImageSrc = ogObject.twitterImageSrc ?? [];
    ogObject.twitterImageProperty = ogObject.twitterImageProperty ?? ogObject.twitterImageSrc; // deafult to twitterImageSrc
    ogObject.twitterImageWidth = ogObject.twitterImageWidth ?? [];
    ogObject.twitterImageHeight = ogObject.twitterImageHeight ?? [];
    ogObject.twitterImageAlt = ogObject.twitterImageAlt ?? [];
  }

  // format twitter images and limit to 10
  const twitterImages: TwitterImageObject[] = zip(
    ogObject.twitterImageProperty,
    ogObject.twitterImageWidth,
    ogObject.twitterImageHeight,
    ogObject.twitterImageAlt,
  )
    .map(mediaMapperTwitterImage)
    .filter((value:TwitterImageObject) => value.url !== undefined && value.url !== '')
    .filter((value:TwitterImageObject, index:number) => index < 10)
    .sort(mediaSorter);

  // sets twitter property/width/height/stream to empty array if one these exists
  if (ogObject.twitterPlayerProperty
    ?? ogObject.twitterPlayerWidth
    ?? ogObject.twitterPlayerHeight
    ?? ogObject.twitterPlayerStream
  ) {
    ogObject.twitterPlayerProperty = ogObject.twitterPlayerProperty ?? [];
    ogObject.twitterPlayerWidth = ogObject.twitterPlayerWidth ?? [];
    ogObject.twitterPlayerHeight = ogObject.twitterPlayerHeight ?? [];
    ogObject.twitterPlayerStream = ogObject.twitterPlayerStream ?? [];
  }

  // format twitter player and limit to 10
  const twitterPlayers: TwitterPlayerObject[] = zip(
    ogObject.twitterPlayerProperty,
    ogObject.twitterPlayerWidth,
    ogObject.twitterPlayerHeight,
    ogObject.twitterPlayerStream,
  ).map(mediaMapperTwitterPlayer)
    .filter((value:TwitterPlayerObject) => value.url !== undefined && value.url !== '')
    .filter((value:TwitterPlayerObject, index:number) => index < 10)
    .sort(mediaSorter);

  // sets music property/songTrack/songDisc to empty array if one these exists
  if (ogObject.musicSongProperty ?? ogObject.musicSongTrack ?? ogObject.musicSongDisc ?? ogObject.musicSongUrl) {
    ogObject.musicSongUrl = ogObject.musicSongUrl ?? [];
    ogObject.musicSongProperty = ogObject.musicSongProperty ?? ogObject.musicSongUrl; // deafult to musicSongUrl
    ogObject.musicSongTrack = ogObject.musicSongTrack ?? [];
    ogObject.musicSongDisc = ogObject.musicSongDisc ?? [];
  }

  // format music songs and limit to 10
  const musicSongs: MusicSongObject[] = zip(ogObject.musicSongProperty, ogObject.musicSongTrack, ogObject.musicSongDisc)
    .map(mediaMapperMusicSong)
    .filter((value:MusicSongObject) => value.url !== undefined && value.url !== '')
    .filter((value:MusicSongObject, index:number) => index < 10)
    .sort(mediaSorterMusicSong);

  // remove old values since everything will live under the main property
  fields.filter((item) => (item.multiple && /(ogImage|ogVideo|twitter|musicSong).*/.exec(item.fieldName)))
    .forEach((item) => {
      Reflect.deleteProperty(ogObject, item.fieldName);
    });

  if (ogImages.length) ogObject.ogImage = ogImages;
  if (ogVideos.length) ogObject.ogVideo = ogVideos;
  if (twitterImages.length) ogObject.twitterImage = twitterImages;
  if (twitterPlayers.length) ogObject.twitterPlayer = twitterPlayers;
  if (musicSongs.length) ogObject.musicSong = musicSongs;

  // removes any undefs
  ogObject = removeNestedUndefinedValues(ogObject);

  return ogObject;
}

export default mediaSetup;
