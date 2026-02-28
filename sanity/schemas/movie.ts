export default {
  name: 'movie',
  title: 'Movie',
  type: 'document',
  fields: [
    {
      name: 'title',
      title: 'Title',
      type: 'string',
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
    },
    {
      name: 'tmdb_id',
      title: 'TMDB ID',
      type: 'number',
    },
    {
      name: 'type',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          { title: 'Film', value: 'film' },
          { title: 'TV Series', value: 'tv' },
        ],
      },
    },
    {
      name: 'custom_description',
      title: 'Editorial Description',
      type: 'text',
      rows: 4,
    },
    {
      name: 'stream_url',
      title: 'Stream URL (Video/HLS)',
      type: 'url',
    },
    {
      name: 'subtitle_file',
      title: 'Subtitle File (SRT)',
      type: 'file',
      options: {
        accept: '.srt',
      },
    },
    {
      name: 'poster',
      title: 'Poster Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'backdrop',
      title: 'Backdrop Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'seo_title',
      title: 'SEO Title',
      type: 'string',
    },
    {
      name: 'seo_description',
      title: 'SEO Description',
      type: 'text',
    },
  ],
};
