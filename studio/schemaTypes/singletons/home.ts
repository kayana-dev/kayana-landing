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

/** A title plus a list of photos. Optional: the section stays off the site until it has photos. */
const photoSection = (name: string, title: string, description: string, max: number) =>
  defineField({
    name,
    title,
    type: 'object',
    group: name,
    options: {collapsible: false},
    fields: [
      ...localized({
        ...defineHeadline({name: 'title', title: 'Title', max: 60}),
        validation: (rule: any) => rule.max(1),
      } as FieldDefinition),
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
      'Exactly four photos of one client, in order: getting ready (landscape), portrait on campus (portrait), with family (portrait), celebrating (landscape).',
      4,
    ),
    photoSection(
      'behindTheScenes',
      'Behind the scenes',
      'The team at work. 5 to 8 photos, landscape and portrait mixed.',
      12,
    ),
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
