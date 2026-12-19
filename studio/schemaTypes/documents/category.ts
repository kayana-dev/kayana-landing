import {TagIcon} from '@sanity/icons/Tag'
import {defineField, defineType} from 'sanity'
import {localized} from '../helpers'

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  icon: TagIcon,
  fields: [
    ...localized(
      defineField({
        name: 'title',
        type: 'string',
        description: 'Shown as a filter above the project photos.',
        validation: (rule) => rule.required().max(20),
      }),
    ),
  ],
})
