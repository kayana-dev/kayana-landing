import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineArrayMember, defineField, defineType, type FieldDefinition} from 'sanity'
import {defineHeadline, defineImage, localized} from '../helpers'

// `hidden` fields are no longer shown on the site; they are kept so existing content isn't lost
const eyebrow = defineField({
  name: 'eyebrow',
  hidden: true,
  title: 'Section label',
  type: 'string',
  validation: (rule) => rule.required().max(24),
})

/** A headline that may stay empty while its section is off the site. */
const optionalTitle = (max: number) =>
  localized({
    ...defineHeadline({name: 'title', title: 'Title', max}),
    validation: (rule: any) => rule.max(1),
  } as FieldDefinition)

/** A short translatable paragraph under a section title. */
const body = (max: number) =>
  localized(
    defineField({
      name: 'body',
      title: 'Text',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(max),
    }),
  )

/** A title plus a list of photos. Optional: the section stays off the site until it has photos. */
const photoSection = (
  name: string,
  title: string,
  description: string,
  max: number,
  extraFields: FieldDefinition[] = [],
) =>
  defineField({
    name,
    title,
    type: 'object',
    group: name,
    options: {collapsible: false},
    fields: [
      ...optionalTitle(60),
      ...extraFields,
      defineField({
        name: 'photos',
        title: 'Photos',
        type: 'array',
        description,
        of: [
          defineArrayMember({
            type: 'image',
            options: {hotspot: true},
            fields: [
              ...localized(
                defineField({
                  name: 'alt',
                  title: 'Alt text',
                  type: 'string',
                  validation: (rule) => rule.required().max(160),
                }),
              ),
            ],
            preview: {select: {media: 'asset', title: 'alt'}},
          }),
        ],
        validation: (rule) => rule.max(max),
      }),
    ],
  })

export const home = defineType({
  name: 'home',
  title: 'Home page sections',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    {name: 'projects', title: 'Our work', default: true},
    {name: 'story', title: 'One session'},
    {name: 'behindTheScenes', title: 'Behind the scenes'},
    {name: 'selection', title: 'Photo selection'},
    {name: 'albums', title: 'Albums'},
    {name: 'testimonials', title: 'Testimonials'},
    {name: 'contact', title: 'Contact'},
  ],
  fields: [
    defineField({
      name: 'projects',
      title: 'Our work',
      type: 'object',
      group: 'projects',
      options: {collapsible: false},
      description: 'The section header. The photos themselves are under Projects.',
      fields: [
        ...localized(eyebrow),
        ...localized(
          defineHeadline({name: 'title', title: 'Title', max: 80}),
        ),
        ...localized(
          defineField({
            name: 'blurb',
            hidden: true,
            type: 'text',
            rows: 3,
            validation: (rule) => rule.required().max(200),
          }),
        ),
        ...localized(
          defineField({
            name: 'ctaLabel',
            title: 'Link label',
            type: 'string',
            validation: (rule) => rule.max(30),
          }),
        ),
        defineField({
          name: 'ctaHref',
          title: 'Link URL',
          type: 'url',
          description: 'e.g. the full portfolio or Instagram. Leave empty to hide the link.',
          validation: (rule) => rule.uri({scheme: ['https']}),
        }),
      ],
    }),
    defineField({
      name: 'ctaPrimary',
      title: 'Why us',
      type: 'ctaBlock',
      hidden: true,
      options: {collapsible: false},
    }),
    photoSection(
      'story',
      'One session',
      'Exactly four photos of one client, in order: landscape, portrait, portrait, landscape. Start with the strongest one.',
      4,
    ),
    photoSection(
      'behindTheScenes',
      'Behind the scenes',
      'The team at work. 5 to 8 photos, landscape and portrait mixed.',
      12,
    ),
    photoSection(
      'selection',
      'Photo selection',
      'Shown with a "Coming soon" tag: an animated demo of a client picking photos and sending them to the admin. Exactly six photos, ideally from one session; their file names appear in the demo. The section stays off the site until it has six.',
      6,
      body(220),
    ),
    defineField({
      name: 'albums',
      title: 'Albums',
      type: 'object',
      group: 'albums',
      options: {collapsible: false},
      description: 'Printed albums clients can order. The section stays off the site until it has an album.',
      fields: [
        ...optionalTitle(60),
        ...body(240),
        defineField({
          name: 'size',
          title: 'Album size (cm)',
          type: 'number',
          description: 'Albums are square; this is the length of one side.',
          initialValue: 25,
          validation: (rule) => rule.integer().min(10).max(60),
        }),
        ...localized(
          defineField({
            name: 'ctaLabel',
            title: 'Order link label',
            type: 'string',
            description: 'Opens WhatsApp with an album order message. Leave empty to hide the link.',
            validation: (rule) => rule.max(30),
          }),
        ),
        ...localized(
          defineField({
            name: 'makerNote',
            title: 'Coming soon note',
            type: 'string',
            description: 'Shown after a "Coming soon" tag, e.g. about designing an album online. Leave empty to hide.',
            validation: (rule) => rule.max(90),
          }),
        ),
        defineField({
          name: 'items',
          title: 'Albums',
          type: 'array',
          description: '2 to 4 albums, each a cover and one open spread. Photos are cropped square around the hotspot.',
          of: [
            defineArrayMember({
              name: 'album',
              title: 'Album',
              type: 'object',
              fields: [
                defineImage({name: 'cover', title: 'Cover'}),
                defineImage({name: 'left', title: 'Left page'}),
                defineImage({name: 'right', title: 'Right page'}),
              ],
              preview: {select: {media: 'cover', title: 'cover.alt'}},
            }),
          ],
          validation: (rule) => rule.max(4),
        }),
      ],
    }),
    defineField({
      name: 'testimonials',
      title: 'Testimonials',
      type: 'object',
      group: 'testimonials',
      options: {collapsible: false},
      description: 'The section header. The quotes themselves are under Testimonials.',
      fields: [
        ...localized(eyebrow),
        ...localized(
          defineHeadline({name: 'title', title: 'Title', max: 40}),
        ),
        ...localized(
          defineField({
            name: 'blurb',
            hidden: true,
            type: 'string',
            validation: (rule) => rule.required().max(80),
          }),
        ),
        defineImage({
          name: 'background',
          title: 'Background photo',
          decorative: true,
          hidden: true,
        }),
      ],
    }),
    defineField({
      name: 'ctaClosing',
      title: 'One last thing',
      type: 'ctaBlock',
      hidden: true,
      options: {collapsible: false},
    }),
    defineField({
      name: 'contact',
      title: 'Contact',
      type: 'object',
      group: 'contact',
      options: {collapsible: false},
      description: 'Contact details themselves are under Site settings.',
      fields: [
        ...localized(eyebrow),
        ...localized(defineHeadline({name: 'title', title: 'Title', max: 60})),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Home page sections'})},
})
