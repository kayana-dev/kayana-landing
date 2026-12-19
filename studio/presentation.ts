import {defineDocuments, defineLocations, type PresentationPluginOptions} from 'sanity/presentation'

const home = [
  {title: 'Beranda (Indonesian)', href: '/'},
  {title: 'Home (English)', href: '/en'},
]

/**
 * Every document type renders on the single landing page.
 */
export const resolve: PresentationPluginOptions['resolve'] = {
  mainDocuments: defineDocuments([
    {route: '/', filter: `_type == "hero" && _id == "hero"`},
    {route: '/en', filter: `_type == "hero" && _id == "hero"`},
  ]),
  locations: Object.fromEntries(
    ['siteSettings', 'hero', 'about', 'home', 'project', 'category', 'testimonial'].map((type) => [
      type,
      defineLocations({locations: home}),
    ]),
  ),
}
