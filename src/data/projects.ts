export type ProjectCategory =
  | 'Product Visualization'
  | 'Game Assets'
  | 'Hard Surface'
  | 'Character & Concept'
  | 'Product Animation'
  | 'Environment & Props';

export type Project = {
  id: string;
  title: string;
  category: ProjectCategory;
  description: string;
  image?: string;
  url: string;
  /** User-owned public Behance portfolio work. */
  source: 'Behance';
};

const behanceProject = (id: string) => `https://www.behance.net/gallery/${id}`;
const behanceImage = (path: string) => `https://mir-s3-cdn-cf.behance.net/projects/404/${path}`;

/**
 * Artwork previews and destinations are taken from Abhi Parsana's public Behance profile.
 * Descriptions are intentionally short and grounded in the visible subject/title; detailed
 * production notes are available on each original project page.
 */
export const projects: Project[] = [
  {
    id: 'luxury-watch',
    title: 'Luxury Watch — 3D Product Visualization',
    category: 'Product Visualization',
    description: 'A luxury wristwatch hero render with warm studio lighting, reflective metal, and a deep blue dial. Open the original project for the full presentation.',
    image: behanceImage('0ac26d255975375.Y3JvcCwxOTk5LDE1NjQsMCwyMTc.jpg'),
    url: behanceProject('255975375/Luxury-Watch-3D-Product-Visualization'),
    source: 'Behance',
  },
  {
    id: 'phantom-spectrum',
    title: 'Phantom Spectrum',
    category: 'Game Assets',
    description: 'A futuristic sci-fi weapon asset presented against an outdoor studio environment, with a long angular silhouette and contrasting red accents.',
    image: behanceImage('473d74227426541.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('227426541/Phantom-Spectrum'),
    source: 'Behance',
  },
  {
    id: 'perfume-bottle-animation',
    title: 'Luxury Perfume Bottle — 3D Product Animation',
    category: 'Product Animation',
    description: 'A premium fragrance bottle study focused on glass, metallic details, reflections, and a refined studio composition.',
    image: behanceImage('54258d252309125.Y3JvcCwxMDgwLDg0NCwwLDUzNw.png'),
    url: behanceProject('252309125/Luxury-Perfume-Bottle-3D-Product-Animation'),
    source: 'Behance',
  },
  {
    id: 'orange-trail-footwear',
    title: 'Orange Trail — 3D Footwear Visualization',
    category: 'Product Visualization',
    description: 'A footwear visualization presented in an exhibition-inspired setting, pairing an orange trail-inspired display with a hero shoe render.',
    image: behanceImage('e37947257575963.Y3JvcCwxMjkzLDEwMTIsMzEwLDA.jpg'),
    url: behanceProject('257575963/ORANGE-TRAIL-3D-Footwear-Visualization'),
    source: 'Behance',
  },
  {
    id: 'xbox-controller',
    title: 'Xbox Controller — 3D Product Visualization',
    category: 'Product Visualization',
    description: 'A wireless game controller displayed as a hero product, with careful attention to its silhouette, button layout, materials, and blue studio lighting.',
    image: behanceImage('52ec22243261001.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg'),
    url: behanceProject('243261001/Xbox-Controller-3D-Product-Visualization'),
    source: 'Behance',
  },
  {
    id: 'optical-glasses',
    title: 'Stylish Optical Glasses | 3D Product Render',
    category: 'Product Visualization',
    description: 'A product render of modern optical frames, using a bold red backdrop to emphasize the frame shape, lens profile, and glossy surface.',
    image: behanceImage('19baf1243094335.Y3JvcCwxMzc2LDEwNzcsMjcyLDA.jpg'),
    url: behanceProject('243094335/Stylish-Optical-Glasses-3D-Product-Render'),
    source: 'Behance',
  },
  {
    id: 'hair-dryer',
    title: '3D Hair Dryer Product Design',
    category: 'Product Visualization',
    description: 'A product design study exploring the form and component shapes of a handheld dryer with a clean, pastel studio treatment.',
    image: behanceImage('5f1247228846959.Y3JvcCwxMDgwLDg0NCwwLDUzNw.png'),
    url: behanceProject('228846959/3D-Hair-Dryer-Product-Design'),
    source: 'Behance',
  },
  {
    id: 'wireless-earbuds',
    title: 'Cinematic Wireless Earbuds — 3D Product Visualization',
    category: 'Product Visualization',
    description: 'A compact earbuds-and-case product render with glossy orange-red surfaces and soft, controlled studio lighting.',
    image: behanceImage('b32fed250462827.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg'),
    url: behanceProject('250462827/Cinematic-Wireless-Earbuds-3D-Product-Visualization'),
    source: 'Behance',
  },
  {
    id: 'realistic-keyboard',
    title: 'Realistic Keyboard — 3D Product Visualization',
    category: 'Hard Surface',
    description: 'A full keyboard product render emphasizing the key layout, casing, and RGB-style accents against a saturated green backdrop.',
    image: behanceImage('3062be248451207.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg'),
    url: behanceProject('248451207/Realistic-Keyboard-3D-Product-Visualization'),
    source: 'Behance',
  },
  {
    id: 'viking-shield',
    title: 'Realistic Viking Shield',
    category: 'Game Assets',
    description: 'A circular wooden shield prop with a weathered metal rim, rivets, and a layered central boss detail.',
    image: behanceImage('be83af240151919.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('240151919/Realistic-Viking-Shield'),
    source: 'Behance',
  },
  {
    id: 'revolver',
    title: 'Revolver 3D',
    category: 'Game Assets',
    description: 'A stylized hard-surface revolver model combining dark metal, a warm grip, and visible mechanical detailing.',
    image: behanceImage('fb148e220104945.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('220104945/Revolver-3D'),
    source: 'Behance',
  },
  {
    id: '3d-gun',
    title: '3D Gun',
    category: 'Game Assets',
    description: 'A separate weapon-modeling study from the portfolio. The original thumbnail is currently unavailable from Behance, so open the source page to view the work.',
    url: behanceProject('213107107/3D-Gun'),
    source: 'Behance',
  },
  {
    id: 'cartoon-character',
    title: '3D Cartoon Character',
    category: 'Character & Concept',
    description: 'A stylized character model with simplified proportions, sculpted hair, and a casual outfit, shown in a neutral studio setup.',
    image: behanceImage('621814218387009.Y3JvcCwxMDgwLDg0NCwwLDM0Mg.png'),
    url: behanceProject('218387009/3D-Cartoon-Character'),
    source: 'Behance',
  },
  {
    id: '3d-character',
    title: '3D Character',
    category: 'Character & Concept',
    description: 'A stylized character design study featuring a sports-inspired outfit, hair silhouette, and expressive proportions.',
    image: behanceImage('eef649221009971.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('221009971/3D-Character'),
    source: 'Behance',
  },
  {
    id: 'character-animation',
    title: '3D Character Animation',
    category: 'Character & Concept',
    description: 'A character animation study captured in a dynamic kicking pose, showing body movement and balance.',
    image: behanceImage('962d2f169751987.Y3JvcCw5MjAsNzIwLDE4MCww.jpg'),
    url: behanceProject('169751987/3D-Character-Animation'),
    source: 'Behance',
  },
  {
    id: '3d-bull',
    title: '3D Bull',
    category: 'Character & Concept',
    description: 'A stylized bull character model with broad proportions and curved horns, presented with dramatic blue studio lighting.',
    image: behanceImage('ce477b187992379.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg'),
    url: behanceProject('187992379/3D-Bull'),
    source: 'Behance',
  },
  {
    id: 'lighthouse',
    title: 'Lighthouse 3D Model',
    category: 'Environment & Props',
    description: 'A coastal lighthouse environment with masonry, a small keeper’s building, a red roof, and atmospheric outdoor lighting.',
    image: behanceImage('5c118c219336811.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('219336811/Lighthouse-3D-Model'),
    source: 'Behance',
  },
  {
    id: '3d-glasses',
    title: '3D Glasses Product Design',
    category: 'Product Visualization',
    description: 'A second eyewear project exploring a clean frame silhouette, light lenses, and a red monochrome product backdrop.',
    image: behanceImage('822401228844029.Y3JvcCwxMzc2LDEwNzcsMjcyLDA.jpg'),
    url: behanceProject('228844029/3D-Glasses-Product-Design'),
    source: 'Behance',
  },
  {
    id: 'mustang',
    title: '3D Mustang',
    category: 'Hard Surface',
    description: 'A front-facing sports-car render emphasizing the grille, lighting, paint reflections, and a dramatic dark showroom.',
    image: behanceImage('d8b1c7219272209.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg'),
    url: behanceProject('219272209/3D-Mustang'),
    source: 'Behance',
  },
  {
    id: 'perfume-product',
    title: 'Perfume Product',
    category: 'Product Visualization',
    description: 'A close-up fragrance bottle render using a deep blue glass body and directional light to emphasize reflections and product lettering.',
    image: behanceImage('611772221693761.Y3JvcCwxMDgwLDg0NCwwLDM4NA.png'),
    url: behanceProject('221693761/Perfume-Product'),
    source: 'Behance',
  },
  {
    id: '3d-cat',
    title: '3D Cat',
    category: 'Character & Concept',
    description: 'A close-up stylized animal character study with smooth forms, warm material tones, and colored rim lighting.',
    image: behanceImage('2e9a69187154449.Y3JvcCw5MjAsNzIwLDE4MCww.jpg'),
    url: behanceProject('187154449/3D-Cat'),
    source: 'Behance',
  },
  {
    id: 'horror-hospital',
    title: '3D Horror Hospital',
    category: 'Environment & Props',
    description: 'A horror environment scene featuring a dim clinical interior, red wall markings, teal flooring, and dramatic low-key lighting.',
    image: behanceImage('c939d1180729445.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('180729445/3D-Horror-Hospital'),
    source: 'Behance',
  },
  {
    id: '3d-car',
    title: '3D Car',
    category: 'Hard Surface',
    description: 'A classic coupe model shown in a moody night-time garage scene with reflective bodywork and focused headlights.',
    image: behanceImage('240419180722361.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('180722361/3D-Car'),
    source: 'Behance',
  },
  {
    id: '3d-office',
    title: '3D Office',
    category: 'Environment & Props',
    description: 'An interior environment study featuring a modern office layout, staircases, furniture, plants, and warm overhead lighting.',
    image: behanceImage('4320a3180628511.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('180628511/3D-Office'),
    source: 'Behance',
  },
  {
    id: 'robot',
    title: 'Robot',
    category: 'Character & Concept',
    description: 'A compact mechanical robot character with a rounded body, antenna details, and contrasting metal and painted components.',
    image: behanceImage('588ee7227357313.Y3JvcCwxMzgwLDEwODAsMjcwLDA.jpg'),
    url: behanceProject('227357313/Robot'),
    source: 'Behance',
  },
  {
    id: 'tv-robot',
    title: '3D TVRobot',
    category: 'Character & Concept',
    description: 'A retro television-inspired robot character modeled with antennae, a simple display body, and a small pedestal.',
    image: behanceImage('cd9321167968471.Y3JvcCw5MjAsNzIwLDE4MCww.jpg'),
    url: behanceProject('167968471/3D-TVRobot'),
    source: 'Behance',
  },
  {
    id: 'bicycle',
    title: '3D Bicycle',
    category: 'Hard Surface',
    description: 'A bicycle model presented in a neutral studio, with attention to the frame, wheel spokes, handlebars, and cast shadows.',
    image: behanceImage('79faa8167058539.Y3JvcCw4NjIsNjc1LDE2OCww.jpg'),
    url: behanceProject('167058539/3D-Bicycle'),
    source: 'Behance',
  },
  {
    id: 'train',
    title: 'Train',
    category: 'Environment & Props',
    description: 'A rail vehicle model presented in a natural setting, with a weathered exterior, surrounding vegetation, and atmospheric lighting.',
    image: behanceImage('93a090215372687.Y3JvcCwxMzgwLDEwODAsMjcwLDA.png'),
    url: behanceProject('215372687/Train'),
    source: 'Behance',
  },
  {
    id: 'rocket',
    title: '3D Rocket Object',
    category: 'Hard Surface',
    description: 'A compact rocket model with bright orange bodywork and red fins, staged in a simple studio environment.',
    image: behanceImage('bec050166279623.Y3JvcCw5MjAsNzIwLDE4MCww.jpg'),
    url: behanceProject('166279623/3D-Roket-Object'),
    source: 'Behance',
  },
];

export const projectCategories = [
  'All Projects',
  'Product Visualization',
  'Game Assets',
  'Hard Surface',
  'Character & Concept',
  'Product Animation',
  'Environment & Props',
] as const;
