import {HomeIcon} from '@sanity/icons/Home'
import {defineArrayMember, defineField, defineType} from 'sanity'
import {defineHeadline, defineImage, localized} from '../helpers'

export const hero = defineType({
  name: 'hero',
  title: 'Hero',
  type: 'document',
  icon: HomeIcon,
  fields: [
    ...localized(
      defineHeadline({name: 'headline', title: 'Headline', max: 60}),
    ),
    ...localized(
      defineField({
        name: 'subline',
        title: 'Line under the headline',
        type: 'string',
        description: 'What you offer and where, e.g. Graduation photography in Bali.',
        validation: (rule) => rule.max(60),
      }),
    ),
    defineImage({
      name: 'background',
      title: 'Background photo',
      description: 'Full-bleed, black and white. Sits behind the people cutouts.',
      decorative: true,
    }),
    defineField({
      name: 'cutouts',
      title: 'People cutouts',
      type: 'array',
      description:
        'Exactly three transparent PNGs, in order: left, middle (largest, drawn behind), right.',
      of: [
        defineArrayMember({
          type: 'image',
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
          preview: {
            select: {media: 'asset', title: 'alt'},
          },
        }),
      ],
      validation: (rule) => rule.required().length(3),
    }),
    defineField({
      name: 'credits',
      title: 'Photo credits',
      type: 'array',
      // No longer shown on the site; kept so existing content isn't lost
      hidden: true,
      of: [
        defineArrayMember({
          type: 'object',
          name: 'credit',
          fields: [
            ...localized(
              defineField({
                name: 'title',
                type: 'string',
                validation: (rule) => rule.required().max(40),
              }),
            ),
            defineField({
              name: 'meta',
              type: 'string',
              description: 'Camera, campus or location',
              validation: (rule) => rule.required().max(24),
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'meta'}},
        }),
      ],
      validation: (rule) => rule.max(3),
    }),
  ],
  preview: {prepare: () => ({title: 'Hero'})},
})
