const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  // 1. Tạo users
  const pw = await bcrypt.hash('password123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin',
      passwordHash: pw,
      role: 'ADMIN',
    },
  });

  const user1 = await prisma.user.upsert({
    where: { email: 'user1@example.com' },
    update: {},
    create: {
      email: 'user1@example.com',
      name: 'John Doe',
      passwordHash: pw,
      role: 'USER',
    },
  });

  // 2. Tạo movies
  const movies = await Promise.all([
    prisma.movie.upsert({
      where: { tmdbId: 27205 },
      update: {},
      create: {
        tmdbId: 27205,
        title: 'Inception',
        overview: 'A thief who steals corporate secrets through dream-sharing technology.',
        posterPath: '/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
        releaseDate: new Date('2010-07-16'),
        runtime: 148,
      },
    }),
    prisma.movie.upsert({
      where: { tmdbId: 550 },
      update: {},
      create: {
        tmdbId: 550,
        title: 'Fight Club',
        overview: 'An insomniac office worker and a soap salesman build a global organization.',
        posterPath: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
        releaseDate: new Date('1999-10-15'),
        runtime: 139,
      },
    }),
    prisma.movie.upsert({
      where: { tmdbId: 278 },
      update: {},
      create: {
        tmdbId: 278,
        title: 'The Shawshank Redemption',
        overview: 'Two imprisoned men bond over a number of years, finding solace and eventual redemption.',
        posterPath: '/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg',
        releaseDate: new Date('1994-09-23'),
        runtime: 142,
      },
    }),
  ]);

  // 3. Tạo favorites
  await prisma.favorite.createMany({
    data: [
      { userId: admin.id, movieId: movies[0].id },
      { userId: user1.id, movieId: movies[0].id },
      { userId: user1.id, movieId: movies[1].id },
    ],
    skipDuplicates: true,
  });

  // 4. Tạo reviews
  await prisma.review.createMany({
    data: [
      {
        userId: admin.id,
        movieId: movies[0].id,
        rating: 5,
        comment: 'Phim hay tuyệt vời! Cốt truyện phức tạp và hấp dẫn.',
      },
      {
        userId: user1.id,
        movieId: movies[0].id,
        rating: 4,
        comment: 'Rất thích phim này, xem nhiều lần vẫn thấy hay.',
      },
      {
        userId: user1.id,
        movieId: movies[1].id,
        rating: 5,
        comment: 'Kiệt tác điện ảnh! Must watch!',
      },
    ],
  });

  console.log('✅ Seed hoàn tất!');
  console.log('📊 Thống kê:');
  console.log('   - Users: 2 (admin + user1)');
  console.log('   - Movies: ' + movies.length);
  console.log('   - Favorites: 3');
  console.log('   - Reviews: 3');
  console.log('');
  console.log('🔑 Thông tin đăng nhập:');
  console.log('   Admin: admin@example.com / password123');
  console.log('   User:  user1@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Lỗi:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });