import {defineArrayMember, defineField, type FieldDefinition, type PortableTextBlock} from 'sanity'

/**
 * A translatable field: the English field, followed by an optional Indonesian twin named
 * `<field>_id` with the same limits. The site falls back to English while the twin is empty
 * (`t()` in src/sanity/queries.ts). Spread the result into `fields`.
 */
export function localized(field: FieldDefinition): FieldDefinition[] {
  const title = field.title ?? field.name.charAt(0).toUpperCase() + field.name.slice(1)
  // Each field type narrows its own rule; only methods shared by all of them are used here
  const validation = field.validation as ((rule: any) => any) | undefined

  return [
    field,
    {
      ...field,
      name: `${field.name}_id`,
      title: `${title} (Indonesian)`,
      description: 'Shown to Indonesian visitors. English is used while this is empty.',
      initialValue: undefined,
      validation: (rule: any) => [
        validation ? validation(rule).optional() : rule,
        rule.custom((value: unknown, {parent}: {parent?: Record<string, unknown>}) =>
          value || !parent?.[field.name] ? true : 'Not translated yet',
        ).warning(),
      ],
    } as FieldDefinition,
  ]
}

/**
 * Plain-text length of a Portable Text value.
 */
function plainText(blocks: PortableTextBlock[] | undefined) {
  return (blocks ?? [])
    .flatMap((block) => (Array.isArray(block.children) ? block.children : []))
    .map((child) => (typeof child.text === 'string' ? child.text : ''))
    .join('')
}

/**
 * Number of separate italic runs in a Portable Text value. Adjacent italic
 * spans count as one phrase.
 */
function italicRuns(blocks: PortableTextBlock[] | undefined) {
  let runs = 0
  for (const block of blocks ?? []) {
    let inItalic = false
    for (const child of Array.isArray(block.children) ? block.children : []) {
      const italic = Array.isArray(child.marks) && child.marks.includes('em')
      if (italic && !inItalic) runs++
      inItalic = italic
    }
  }
  return runs
}

/**
 * A one-paragraph headline whose only formatting is italic (DESIGN.md:
 * "at most one italic accent per headline, no bold"). Editors never see
 * styles, lists, links, bold or colour.
 */
export function defineHeadline({
  name,
  title,
  description,
  max,
}: {
  name: string
  title: string
  description?: string
  max: number
}) {
  return defineField({
    name,
    title,
    type: 'array',
    description:
      description ??
      `One paragraph, up to ${max} characters. Italicise one word or phrase (Cmd/Ctrl+I) for the accent.`,
    of: [
      defineArrayMember({
        type: 'block',
        styles: [{title: 'Normal', value: 'normal'}],
        lists: [],
        marks: {decorators: [{title: 'Italic', value: 'em'}], annotations: []},
      }),
    ],
    validation: (rule) =>
      rule
        .required()
        .max(1)
        .custom((value: PortableTextBlock[] | undefined) => {
          const length = plainText(value).length
          if (length > max) return `Too long: ${length}/${max} characters`
          if (italicRuns(value) > 1) return 'Only one italic word or phrase is allowed'
          return true
        }),
  })
}

/**
 * Image with hotspot and required alt text.
 */
export function defineImage({
  name,
  title,
  description,
  decorative = false,
  hidden,
}: {
  name: string
  title: string
  description?: string
  /** Decorative images (backgrounds) get an optional alt. */
  decorative?: boolean
  hidden?: boolean
}) {
  return defineField({
    name,
    title,
    type: 'image',
    description,
    hidden,
    options: {hotspot: true},
    fields: [
      ...localized(
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          description: decorative
            ? 'Optional — this image is decorative.'
            : 'Describe the photo for screen readers and search engines.',
          validation: (rule) => (decorative ? rule.max(160) : rule.required().max(160)),
        }),
      ),
    ],
    // A hidden field has nowhere to show the error
    validation: (rule) => (hidden ? rule : rule.required()),
  })
}
