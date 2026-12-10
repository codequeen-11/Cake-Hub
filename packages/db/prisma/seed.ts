import { PrismaClient, UserRole } from '@prisma/client';
import { createHash } from 'node:crypto';

const prisma = new PrismaClient();

// Simple deterministic hash for seed only; API uses bcrypt/argon2
function seedHash(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

async function main() {
  console.log('Seeding CakeHub database...');

  const bakery = await prisma.bakery.upsert({
    where: { slug: 'sweet-addis' },
    update: {},
    create: {
      name: 'Sweet Addis Bakery',
      slug: 'sweet-addis',
      description:
        'Handcrafted wedding, birthday, and celebration cakes in Bole, Addis Ababa.',
      phone: '+251911223344',
      whatsappNumber: '+251911223344',
      telegramUsername: 'sweetaddisbakery',
      address: 'Bole Medhanialem, near Edna Mall',
      city: 'Addis Ababa',
      depositPercentage: 50,
      paymentInstructions:
        'CBE: 1000123456789 (Sweet Addis Bakery) | Telebirr: 0911223344',
      dailyOrderLimit: 12,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@cakehub.et' },
    update: {},
    create: {
      email: 'admin@cakehub.et',
      name: 'Platform Admin',
      passwordHash: seedHash('Admin123!'),
      role: UserRole.SUPER_ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'owner@sweetaddis.et' },
    update: {},
    create: {
      email: 'owner@sweetaddis.et',
      phone: '+251911223344',
      name: 'Hanna Bekele',
      passwordHash: seedHash('Bakery123!'),
      role: UserRole.BAKERY_OWNER,
      bakeryId: bakery.id,
    },
  });

  const categoriesData = [
    { name: 'Wedding', slug: 'wedding', sortOrder: 1 },
    { name: 'Birthday', slug: 'birthday', sortOrder: 2 },
    { name: 'Graduation', slug: 'graduation', sortOrder: 3 },
    { name: 'Anniversary', slug: 'anniversary', sortOrder: 4 },
  ];

  const categories: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.upsert({
      where: { bakeryId_slug: { bakeryId: bakery.id, slug: cat.slug } },
      update: {},
      create: {
        bakeryId: bakery.id,
        name: cat.name,
        slug: cat.slug,
        sortOrder: cat.sortOrder,
      },
    });
    categories[cat.slug] = created.id;
  }

  const cakesData = [
    {
      name: 'Classic Vanilla Berry Celebration',
      slug: 'classic-vanilla-berry',
      categorySlug: 'birthday',
      description:
        'Three-layer Madagascar vanilla sponge with fresh strawberry compote and whipped Swiss meringue buttercream.',
      basePrice: 2800,
      prepDaysRequired: 2,
      tags: ['popular', 'vanilla', 'berry'],
      images: [
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop',
      ],
      optionGroups: [
        {
          name: 'Size / Weight',
          isRequired: true,
          options: [
            { label: '1 Kg (8-10 servings)', priceDelta: 0 },
            { label: '2 Kg (18-22 servings)', priceDelta: 1800 },
            { label: '3 Kg (30+ servings)', priceDelta: 3500 },
          ],
        },
        {
          name: 'Filling',
          isRequired: true,
          options: [
            { label: 'Strawberry Compote', priceDelta: 0 },
            { label: 'Salted Caramel', priceDelta: 250 },
            { label: 'Chocolate Ganache', priceDelta: 300 },
          ],
        },
      ],
    },
    {
      name: 'Royal Three-Tier Floral Wedding Cake',
      slug: 'royal-floral-wedding',
      categorySlug: 'wedding',
      description:
        'Elegant tiered wedding centerpiece finished in smooth ivory fondant with fresh seasonal florals.',
      basePrice: 14500,
      prepDaysRequired: 7,
      tags: ['wedding', 'tiered', 'floral'],
      images: [
        'https://images.unsplash.com/photo-1535254973040-607b474cb50d?w=800&auto=format&fit=crop',
      ],
      optionGroups: [
        {
          name: 'Tier Size',
          isRequired: true,
          options: [
            { label: '3 Tiers (80 guests)', priceDelta: 0 },
            { label: '4 Tiers (140 guests)', priceDelta: 6500 },
          ],
        },
        {
          name: 'Sponge Flavor',
          isRequired: true,
          options: [
            { label: 'Red Velvet & Cream Cheese', priceDelta: 0 },
            { label: 'Rich Belgian Chocolate', priceDelta: 500 },
            { label: 'Lemon Elderflower', priceDelta: 400 },
          ],
        },
      ],
    },
    {
      name: 'Dark Chocolate Hazelnut Torte',
      slug: 'dark-chocolate-hazelnut',
      categorySlug: 'anniversary',
      description:
        'Decadent dark chocolate sponge layered with roasted hazelnut praline and silky ganache.',
      basePrice: 3400,
      prepDaysRequired: 2,
      tags: ['chocolate', 'hazelnut'],
      images: [
        'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?w=800&auto=format&fit=crop',
      ],
      optionGroups: [
        {
          name: 'Size / Weight',
          isRequired: true,
          options: [
            { label: '1 Kg', priceDelta: 0 },
            { label: '2 Kg', priceDelta: 2000 },
          ],
        },
      ],
    },
    {
      name: 'Gold & Black Graduation Cap Cake',
      slug: 'graduation-cap-cake',
      categorySlug: 'graduation',
      description:
        'Custom celebration cake topped with an edible graduation cap, scroll, and personalized congratulatory message.',
      basePrice: 3800,
      prepDaysRequired: 3,
      tags: ['graduation', 'custom'],
      images: [
        'https://images.unsplash.com/photo-1558301211-0d8c8ddee6ec?w=800&auto=format&fit=crop',
      ],
      optionGroups: [
        {
          name: 'Size / Weight',
          isRequired: true,
          options: [
            { label: '1.5 Kg', priceDelta: 0 },
            { label: '2.5 Kg', priceDelta: 1900 },
          ],
        },
      ],
    },
  ];

  for (const cakeData of cakesData) {
    const existing = await prisma.cake.findUnique({
      where: { bakeryId_slug: { bakeryId: bakery.id, slug: cakeData.slug } },
    });
    if (!existing) {
      await prisma.cake.create({
        data: {
          bakeryId: bakery.id,
          categoryId: categories[cakeData.categorySlug],
          name: cakeData.name,
          slug: cakeData.slug,
          description: cakeData.description,
          basePrice: cakeData.basePrice,
          prepDaysRequired: cakeData.prepDaysRequired,
          tags: cakeData.tags,
          images: cakeData.images,
          optionGroups: {
            create: cakeData.optionGroups.map((g, gi) => ({
              name: g.name,
              isRequired: g.isRequired,
              sortOrder: gi,
              options: {
                create: g.options.map((o, oi) => ({
                  label: o.label,
                  priceDelta: o.priceDelta,
                  sortOrder: oi,
                })),
              },
            })),
          },
        },
      });
    }
  }

  console.log('Seed completed: Sweet Addis Bakery (/b/sweet-addis)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
