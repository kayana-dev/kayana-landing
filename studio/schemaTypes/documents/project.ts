import {ImageIcon} from '@sanity/icons/Image'
import {orderRankField, orderRankOrdering} from '@sanity/orderable-document-list'
import {defineField, defineType} from 'sanity'
import {defineImage, localized} from '../helpers'

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  icon: ImageIcon,
  orderings: [orderRankOrdering],
  fields: [
    ...localized(
      defineField({
        name: 'title',
        type: 'string',
        description: 'Only to find the photo in this list. Not shown on the site.',
        validation: (rule) => rule.required().max(40),
      }),
    ),
    defineField({
      name: 'category',
      type: 'reference',
      to: [{type: 'category'}],
      // The gallery has no filters; kept so existing content isn't lost
      hidden: true,
    }),
    defineImage({
      name: 'image',
      title: 'Photo',
      description: 'Shown in its own proportions; crop it here to change them. The gallery appears on the site once there are 6 photos.',
    }),
    orderRankField({type: 'project'}),
  ],
  preview: {
    select: {title: 'title', media: 'image'},
  },
})
